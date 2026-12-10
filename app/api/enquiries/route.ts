import { NextRequest, NextResponse } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 8;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'unknown';
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d()\s\-]{6,40}$/;

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const now = Date.now();
    const current = rateLimitStore.get(ip);

    if (current && current.resetAt > now) {
      if (current.count >= MAX_REQUESTS_PER_WINDOW) {
        return NextResponse.json(
          { error: 'Too many requests from this network. Please wait a few minutes and try again.' },
          { status: 429 },
        );
      }
      current.count += 1;
    } else {
      rateLimitStore.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    }

    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    // Honeypot check (bots fill hidden website field)
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Spam protection triggered.' }, { status: 400 });
    }

    const name = cleanString(body.name, 120);
    const businessName = cleanString(body.businessName, 160);
    const email = cleanString(body.email, 180).toLowerCase();
    const phone = cleanString(body.phone, 40);
    const serviceInterest = cleanString(body.serviceInterest, 140);
    const preferredDate = cleanString(body.preferredDate, 80);
    const message = cleanString(body.message, 3000);
    const source = cleanString(body.source, 80) || '/consultation';
    const consentGiven = body.consentGiven === true;

    if (name.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name (at least 2 characters).' }, { status: 400 });
    }
    if (businessName.length < 2) {
      return NextResponse.json({ error: 'Please enter your business name.' }, { status: 400 });
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!PHONE_REGEX.test(phone)) {
      return NextResponse.json({ error: 'Please enter a valid phone or WhatsApp number.' }, { status: 400 });
    }
    if (serviceInterest.length < 2) {
      return NextResponse.json({ error: 'Please select a service area.' }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Please share a brief description of your business needs (at least 10 characters).' },
        { status: 400 },
      );
    }
    if (!consentGiven) {
      return NextResponse.json({ error: 'Privacy notice consent is required.' }, { status: 400 });
    }

    // Optional server-side email alert (sent ONLY when configured in server env vars)
    const resendKey = process.env.RESEND_API_KEY;
    const recipient = process.env.NOTIFICATION_RECIPIENT_EMAIL;
    const fromEmail = process.env.NOTIFICATION_FROM_EMAIL;

    let emailDispatched = false;
    if (resendKey && recipient && fromEmail) {
      try {
        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [recipient],
            subject: `New ICE Consultation Request: ${businessName} (${serviceInterest})`,
            text: [
              `Name: ${name}`,
              `Business: ${businessName}`,
              `Email: ${email}`,
              `Phone: ${phone}`,
              `Service Interest: ${serviceInterest}`,
              `Preferred Time: ${preferredDate || 'Not specified'}`,
              `Source Page: ${source}`,
              '',
              `Message:`,
              message,
            ].join('\n'),
          }),
        });
        emailDispatched = emailRes.ok;
      } catch {
        emailDispatched = false;
      }
    }

    return NextResponse.json({
      ok: true,
      emailDispatched,
      sanitized: {
        name,
        businessName,
        email,
        phone,
        serviceInterest,
        preferredDate,
        message,
        source,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process your request.' }, { status: 400 });
  }
}
