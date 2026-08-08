'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  LayoutDashboard, Users, Calendar, Car, Package, UserCheck, CreditCard,
  Settings, MessageSquare, Menu, X, ChevronLeft, Bell, Gift,
} from 'lucide-react';

const navItems = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/bookings', icon: Calendar, label: 'Bookings' },
  { href: '/admin/students', icon: Users, label: 'Students' },
  { href: '/admin/instructors', icon: UserCheck, label: 'Instructors' },
  { href: '/admin/vehicles', icon: Car, label: 'Vehicles' },
  { href: '/admin/packages', icon: Package, label: 'Packages' },
  { href: '/admin/payments', icon: CreditCard, label: 'Payments' },
  { href: '/admin/agents', icon: Gift, label: 'Referral Agents' },
  { href: '/admin/messages', icon: MessageSquare, label: 'Messages' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [company, setCompany] = useState({ name: 'DriveRight Academy', logo: '' });
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setCompany).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-[var(--overlay)] lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'var(--sidebar-bg)', backdropFilter: 'blur(20px)', borderRight: '1px solid var(--card-border)' }}
      >
        <div className="flex items-center justify-between p-4 border-b border-[var(--card-border)]">
          <div className="flex items-center gap-2">
            {company.logo ? (
              <img src={company.logo} alt="" className="h-8 w-8 rounded-lg object-cover" />
            ) : (
              <div className="h-8 w-8 rounded-lg bg-[var(--green)] flex items-center justify-center">
                <Car size={16} className="text-white" />
              </div>
            )}
            <span className="font-bold text-sm truncate">{company.name}</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden w-8 h-8 rounded-lg bg-[var(--muted-bg)] flex items-center justify-center">
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--green)] text-white'
                    : 'hover:bg-[var(--muted-bg)]'
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--card-border)]">
          <Link href="/" className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-[var(--muted-bg)] transition-colors">
            <ChevronLeft size={16} /> View Public Site
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--card-border)]" style={{ background: 'var(--sidebar-bg)', backdropFilter: 'blur(20px)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-9 h-9 glass rounded-xl flex items-center justify-center">
              <Menu size={18} />
            </button>
            <h1 className="text-lg font-bold capitalize">
              {navItems.find((n) => n.href === pathname)?.label || 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button className="glass w-9 h-9 rounded-xl flex items-center justify-center relative">
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[var(--red)] text-white text-[10px] flex items-center justify-center">3</span>
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
