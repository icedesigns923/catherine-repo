'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { auth, db, googleProvider, isBootstrappedAdminEmail } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import {
  DEFAULT_SITE_SETTINGS,
  LEGACY_DEFAULT_ABOUT_STORY,
  LEGACY_DEFAULT_ABOUT_STORY_V2,
  LEGACY_DEFAULT_HERO_COPY,
  LEGACY_DEFAULT_HERO_COPY_V2,
  LEGACY_DEFAULT_HERO_HEADLINE,
  LEGACY_DEFAULT_HERO_HEADLINE_V2,
  resolveSiteSettingString,
  SiteSettingsData,
} from '@/lib/site-settings';
import { SERVICES_DATA } from '@/lib/content';

export type UserRole = 'admin' | 'staff' | 'client';

export interface AppUserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive';
}

export interface PublishedServiceSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  ctaLabel: string;
  imageUrl: string;
  displayOrder: number;
}

const DEFAULT_PUBLISHED_SERVICES: PublishedServiceSummary[] = SERVICES_DATA.map((s, idx) => ({
  id: s.id,
  slug: s.slug,
  title: s.title,
  summary: s.summary,
  ctaLabel: s.ctaLabel,
  imageUrl: s.imageUrl,
  displayOrder: idx + 1,
}));

function mergeSiteSettings(d: Partial<SiteSettingsData> | Record<string, unknown> | null | undefined): SiteSettingsData {
  if (!d) return DEFAULT_SITE_SETTINGS;
  return {
    businessPhone: typeof d.businessPhone === 'string' ? d.businessPhone : DEFAULT_SITE_SETTINGS.businessPhone,
    whatsappNumber: typeof d.whatsappNumber === 'string' ? d.whatsappNumber : DEFAULT_SITE_SETTINGS.whatsappNumber,
    businessEmail: typeof d.businessEmail === 'string' ? d.businessEmail : DEFAULT_SITE_SETTINGS.businessEmail,
    officeLocation: typeof d.officeLocation === 'string' ? d.officeLocation : DEFAULT_SITE_SETTINGS.officeLocation,
    bookingCalendarUrl:
      typeof d.bookingCalendarUrl === 'string' ? d.bookingCalendarUrl : DEFAULT_SITE_SETTINGS.bookingCalendarUrl,
    heroHeadline: resolveSiteSettingString(
      d.heroHeadline,
      [LEGACY_DEFAULT_HERO_HEADLINE, LEGACY_DEFAULT_HERO_HEADLINE_V2],
      DEFAULT_SITE_SETTINGS.heroHeadline,
    ),
    heroSupportingCopy: resolveSiteSettingString(
      d.heroSupportingCopy,
      [LEGACY_DEFAULT_HERO_COPY, LEGACY_DEFAULT_HERO_COPY_V2],
      DEFAULT_SITE_SETTINGS.heroSupportingCopy,
    ),
    primaryCtaLabel:
      typeof d.primaryCtaLabel === 'string' && d.primaryCtaLabel
        ? d.primaryCtaLabel
        : DEFAULT_SITE_SETTINGS.primaryCtaLabel,
    secondaryCtaLabel:
      typeof d.secondaryCtaLabel === 'string' && d.secondaryCtaLabel
        ? d.secondaryCtaLabel
        : DEFAULT_SITE_SETTINGS.secondaryCtaLabel,
    aboutStory: resolveSiteSettingString(
      d.aboutStory,
      [LEGACY_DEFAULT_ABOUT_STORY, LEGACY_DEFAULT_ABOUT_STORY_V2],
      DEFAULT_SITE_SETTINGS.aboutStory,
    ),
    approvedTestimonialsJson:
      typeof d.approvedTestimonialsJson === 'string'
        ? d.approvedTestimonialsJson
        : DEFAULT_SITE_SETTINGS.approvedTestimonialsJson,
    pageCopyJson: typeof d.pageCopyJson === 'string' ? d.pageCopyJson : '',
    heroSlidesJson: typeof d.heroSlidesJson === 'string' ? d.heroSlidesJson : '',
  };
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  userProfile: AppUserProfile | null;
  profileLoading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  siteSettings: SiteSettingsData;
  publishedServices: PublishedServiceSummary[];
  refreshSiteSettings: () => Promise<void>;
  refreshPublicCatalog: () => Promise<void>;
  signInWithGoogle: () => Promise<User | null>;
  logOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  userProfile: null,
  profileLoading: true,
  isAdmin: false,
  isStaff: false,
  siteSettings: DEFAULT_SITE_SETTINGS,
  publishedServices: DEFAULT_PUBLISHED_SERVICES,
  refreshSiteSettings: async () => {},
  refreshPublicCatalog: async () => {},
  signInWithGoogle: async () => null,
  logOut: async () => {},
});

export function useFirebase() {
  return useContext(FirebaseContext);
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-slate-200 bg-[#F3F6F9] rounded-xl p-8">
            <h1 className="text-xl font-bold text-[#042F5E]">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              The application encountered an unexpected data or permission error. Please refresh or sign back in.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                if (typeof window !== 'undefined') window.location.reload();
              }}
              className="mt-6 inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#042F5E] text-white text-sm font-medium hover:bg-[#032245] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function FirebaseProvider({
  children,
  initialSiteSettings,
  initialServices,
}: {
  children: React.ReactNode;
  initialSiteSettings?: Partial<SiteSettingsData> | null;
  initialServices?: PublishedServiceSummary[];
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<AppUserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>(() =>
    mergeSiteSettings(initialSiteSettings),
  );
  const [publishedServices, setPublishedServices] = useState<PublishedServiceSummary[]>(() =>
    initialServices !== undefined ? initialServices : DEFAULT_PUBLISHED_SERVICES,
  );

  const loadSiteSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'site_settings', 'public'));
      if (snap.exists()) {
        setSiteSettings(mergeSiteSettings(snap.data()));
      }
    } catch {
      // Keep current/default site settings silently
    }
  }, []);

  const loadPublishedServices = useCallback(async () => {
    try {
      const [settingsSnap, svcSnap] = await Promise.all([
        getDoc(doc(db, 'site_settings', 'public')),
        getDocs(query(collection(db, 'services'), where('status', '==', 'published'), limit(50))),
      ]);
      if (settingsSnap.exists()) {
        setSiteSettings(mergeSiteSettings(settingsSnap.data()));
      }
      if (!svcSnap.empty) {
        const mapped: PublishedServiceSummary[] = svcSnap.docs.map((d, idx) => {
          const data = d.data();
          return {
            id: d.id,
            slug: String(data.slug || d.id),
            title: String(data.title || ''),
            summary: String(data.summary || ''),
            ctaLabel: String(data.ctaLabel || 'Book a Consultation'),
            imageUrl: String(data.imageUrl || '/images/hero_sme_operations_1796765481255.jpg'),
            displayOrder: Number(data.displayOrder || idx + 1),
          };
        });
        mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
        const seen = new Set<string>();
        setPublishedServices(
          mapped.filter((item) => {
            if (!item.slug || seen.has(item.slug)) return false;
            seen.add(item.slug);
            return true;
          }),
        );
      } else if (settingsSnap.exists()) {
        setPublishedServices([]);
      }
    } catch {
      // Keep server-bootstrapped services
    }
  }, []);

  const refreshPublicCatalog = useCallback(async () => {
    await loadPublishedServices();
  }, [loadPublishedServices]);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDoc(doc(db, 'site_settings', 'public')),
      getDocs(query(collection(db, 'services'), where('status', '==', 'published'), limit(50))),
    ])
      .then(([settingsSnap, svcSnap]) => {
        if (!active) return;
        if (settingsSnap.exists()) {
          setSiteSettings(mergeSiteSettings(settingsSnap.data()));
        }
        if (!svcSnap.empty) {
          const mapped: PublishedServiceSummary[] = svcSnap.docs.map((d, idx) => {
            const data = d.data();
            return {
              id: d.id,
              slug: String(data.slug || d.id),
              title: String(data.title || ''),
              summary: String(data.summary || ''),
              ctaLabel: String(data.ctaLabel || 'Book a Consultation'),
              imageUrl: String(data.imageUrl || '/images/hero_sme_operations_1796765481255.jpg'),
              displayOrder: Number(data.displayOrder || idx + 1),
            };
          });
          mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
          const seen = new Set<string>();
          setPublishedServices(
            mapped.filter((item) => {
              if (!item.slug || seen.has(item.slug)) return false;
              seen.add(item.slug);
              return true;
            }),
          );
        } else if (settingsSnap.exists()) {
          setPublishedServices([]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    setProfileLoading(true);
    const userPath = `users/${firebaseUser.uid}`;
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);

      const isBootstrapped =
        firebaseUser.emailVerified && isBootstrappedAdminEmail(firebaseUser.email);

      if (snap.exists()) {
        const data = snap.data();
        const resolvedRole: UserRole =
          isBootstrapped
            ? 'admin'
            : data.role === 'admin' || data.role === 'staff'
            ? data.role
            : 'client';
        setUserProfile({
          uid: firebaseUser.uid,
          name: typeof data.name === 'string' ? data.name : firebaseUser.displayName || 'User',
          email: typeof data.email === 'string' ? data.email : firebaseUser.email || '',
          role: resolvedRole,
          status: data.status === 'inactive' ? 'inactive' : 'active',
        });
      } else if (firebaseUser.emailVerified) {
        const initialRole: UserRole = isBootstrapped ? 'admin' : 'client';
        const displayName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Client User').slice(0, 120);
        const emailVal = (firebaseUser.email || '').slice(0, 180);

        await setDoc(userRef, {
          uid: firebaseUser.uid,
          name: displayName,
          email: emailVal,
          role: initialRole,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (isBootstrapped) {
          await setDoc(doc(db, 'admins', firebaseUser.uid), {
            uid: firebaseUser.uid,
            email: emailVal,
            grantedBy: firebaseUser.uid,
            createdAt: serverTimestamp(),
          });
        }

        setUserProfile({
          uid: firebaseUser.uid,
          name: displayName,
          email: emailVal,
          role: initialRole,
          status: 'active',
        });
      } else {
        setUserProfile(null);
      }
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.GET, userPath);
      } catch {
        setUserProfile(null);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        await syncUserProfile(firebaseUser);
      } else {
        setUserProfile(null);
        setProfileLoading(false);
      }
    });
    return () => unsubscribe();
  }, [syncUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const logOut = useCallback(async () => {
    await signOut(auth);
    setUserProfile(null);
  }, []);

  const isBootstrapped = Boolean(user?.emailVerified && isBootstrappedAdminEmail(user?.email));
  const isAdmin = isBootstrapped || (userProfile?.role === 'admin' && userProfile?.status === 'active');
  const isStaff = isAdmin || (userProfile?.role === 'staff' && userProfile?.status === 'active');

  return (
    <AppErrorBoundary>
      <FirebaseContext.Provider
        value={{
          user,
          authReady,
          userProfile,
          profileLoading,
          isAdmin,
          isStaff,
          siteSettings,
          publishedServices,
          refreshSiteSettings: loadSiteSettings,
          refreshPublicCatalog,
          signInWithGoogle,
          logOut,
        }}
      >
        {children}
      </FirebaseContext.Provider>
    </AppErrorBoundary>
  );
}
