'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  LayoutDashboard,
  Inbox,
  FileText,
  Tags,
  Briefcase,
  Cpu,
  Image as ImageIcon,
  Users,
  Calendar,
  Settings,
  UserCheck,
  History,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { AdminAuthGate } from '@/components/admin/AdminAuthGate';
import { AdminOverview } from '@/components/admin/AdminOverview';
import { AdminEnquiries } from '@/components/admin/AdminEnquiries';
import { AdminContentManager } from '@/components/admin/AdminContentManager';
import { AdminClientsDocs } from '@/components/admin/AdminClientsDocs';
import { AdminSettingsUsers } from '@/components/admin/AdminSettingsUsers';
import { AdminPortfolio } from '@/components/admin/AdminPortfolio';
import { AdminPageCopy } from '@/components/admin/AdminPageCopy';
import { useFirebase } from '@/components/FirebaseProvider';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'enquiries', label: 'Enquiry Inbox', icon: Inbox },
  { id: 'clients', label: 'Clients & Docs', icon: Users },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'posts', label: 'Blog Posts', icon: FileText },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'portfolio', label: 'Portfolio Projects', icon: Briefcase },
  { id: 'software', label: 'Software Guides', icon: Cpu },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'page-copy', label: 'Slides & Page Copy', icon: FileText },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'users', label: 'Users & Roles', icon: UserCheck },
  { id: 'audit', label: 'Audit Log', icon: History },
];

export default function AdminDashboardPage() {
  const { user, userProfile, logOut } = useFirebase();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <AdminAuthGate>
      <div className="min-h-screen bg-white flex flex-col lg:flex-row">
        {/* Navy Sidebar */}
        <aside className="w-full lg:w-64 bg-[#042F5E] text-white shrink-0 flex flex-col justify-between">
          <div>
            <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                <Image
                  src="/images/ice-logo.png"
                  alt="ICE Digital Services"
                  width={36}
                  height={36}
                  className="w-full h-full aspect-square object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">ICE Admin</p>
                <p className="text-[11px] text-slate-300 truncate">{userProfile?.role || 'staff'}</p>
              </div>
            </div>

            <nav className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0CA42D] text-white'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-white/10 space-y-2 text-xs">
            <p className="text-slate-300 truncate">{user?.email}</p>
            <div className="flex items-center justify-between gap-2 pt-1">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-slate-200 hover:text-white"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Public Site</span>
              </Link>
              <button
                type="button"
                onClick={() => logOut()}
                className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* White Content Area */}
        <div className="flex-1 min-w-0 bg-white">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">
              Admin Console /{' '}
              <span className="font-semibold text-[#042F5E]">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </p>
            <Link
              href="/portal"
              className="text-xs font-semibold text-[#0CA42D] hover:underline whitespace-nowrap"
            >
              Client Portal
            </Link>
          </div>

          <div className="p-6 lg:p-8 max-w-6xl">
            {activeTab === 'overview' && <AdminOverview onNavigate={setActiveTab} />}
            {activeTab === 'enquiries' && <AdminEnquiries />}
            {activeTab === 'clients' && <AdminClientsDocs mode="clients" />}
            {activeTab === 'appointments' && <AdminClientsDocs mode="appointments" />}
            {activeTab === 'posts' && <AdminContentManager mode="posts" />}
            {activeTab === 'categories' && <AdminContentManager mode="categories" />}
            {activeTab === 'services' && <AdminContentManager mode="services" />}
            {activeTab === 'portfolio' && <AdminPortfolio />}
            {activeTab === 'software' && <AdminContentManager mode="software" />}
            {activeTab === 'media' && <AdminContentManager mode="media" />}
            {activeTab === 'page-copy' && <AdminPageCopy />}
            {activeTab === 'settings' && <AdminSettingsUsers mode="settings" />}
            {activeTab === 'users' && <AdminSettingsUsers mode="users" />}
            {activeTab === 'audit' && <AdminSettingsUsers mode="audit" />}
          </div>
        </div>
      </div>
    </AdminAuthGate>
  );
}
