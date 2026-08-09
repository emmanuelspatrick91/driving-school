'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPut } from '@/lib/api';
import {
  Building, Globe, Phone, Mail, MapPin, Palette, CreditCard, MessageSquare,
  Save, Link2, Hash, Upload, CheckCircle, Image,
} from 'lucide-react';

interface CompanySettings {
  name: string;
  logo: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  yocoPublicKey: string;
  yocoSecretKey: string;
  wabaApiUrl: string;
  wabaApiToken: string;
  wabaPhoneNumberId: string;
  socialMedia: { facebook?: string; instagram?: string; twitter?: string };
  [key: string]: unknown;
}

export default function SettingsPage() {
  const [form, setForm] = useState<CompanySettings>({
    name: '', logo: '', description: '', phone: '', email: '', address: '', website: '',
    yocoPublicKey: '', yocoSecretKey: '', wabaApiUrl: '', wabaApiToken: '', wabaPhoneNumberId: '',
    socialMedia: {},
  });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'company' | 'images' | 'yoco' | 'waba' | 'social'>('company');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<CompanySettings>('/api/settings');
        setForm(data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSave = async () => {
    await apiPut('/api/settings', form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const tabs = [
    { key: 'company' as const, label: 'Company', icon: Building },
    { key: 'images' as const, label: 'Images', icon: Image },
    { key: 'yoco' as const, label: 'Yoco Payment', icon: CreditCard },
    { key: 'waba' as const, label: 'WhatsApp API', icon: MessageSquare },
    { key: 'social' as const, label: 'Social Media', icon: Globe },
  ];

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              tab === key ? 'bg-[var(--green)] text-white' : 'glass hover:bg-[var(--muted-bg)]'
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div className="glass rounded-2xl p-5 sm:p-6">
        {tab === 'company' && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Building size={20} /> Company Details</h2>
            <div>
              <label className="text-sm font-medium mb-1 block">Company Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Logo URL</label>
              <input type="url" value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]"
                placeholder="https://your-logo-url.com/logo.png" />
              {form.logo && (
                <div className="mt-2 flex items-center gap-3">
                  <img src={form.logo} alt="Logo preview" className="h-12 w-12 rounded-xl object-cover" />
                  <span className="text-xs text-[var(--muted)]">Preview</span>
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none resize-none h-20 focus:ring-2 focus:ring-[var(--green)]" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Phone size={14} /> Phone</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Mail size={14} /> Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-1"><MapPin size={14} /> Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Globe size={14} /> Website</label>
              <input type="text" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
            </div>
          </div>
        )}

        {tab === 'images' && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Image size={20} /> Landing Page Images</h2>
            <p className="text-sm text-[var(--muted)]">
              Customize the hero banner and gallery images on your landing page. Paste image URLs below.
            </p>
            <div>
              <label className="text-sm font-medium mb-1 block">Hero Background Image</label>
              <input type="url" value={(form as Record<string, unknown>).heroImage as string || ''} onChange={(e) => setForm({ ...form, heroImage: e.target.value } as CompanySettings)}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]"
                placeholder="https://example.com/hero.jpg" />
              {((form as Record<string, unknown>).heroImage as string) && (
                <div className="mt-2">
                  <img src={(form as Record<string, unknown>).heroImage as string} alt="Hero preview" className="h-24 rounded-xl object-cover" />
                </div>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { key: 'galleryImage1', label: 'Gallery Image 1' },
                { key: 'galleryImage2', label: 'Gallery Image 2' },
                { key: 'galleryImage3', label: 'Gallery Image 3' },
                { key: 'galleryImage4', label: 'Gallery Image 4' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-sm font-medium mb-1 block">{label}</label>
                  <input type="url" value={(form as Record<string, unknown>)[key] as string || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value } as CompanySettings)}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]"
                    placeholder="https://example.com/image.jpg" />
                  {((form as Record<string, unknown>)[key] as string) && (
                    <div className="mt-2">
                      <img src={(form as Record<string, unknown>)[key] as string} alt={`${label} preview`} className="h-20 rounded-xl object-cover" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'yoco' && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><CreditCard size={20} /> Yoco Payment Configuration</h2>
            <p className="text-sm text-[var(--muted)]">
              Configure your Yoco API credentials to accept online payments. Get your keys from the Yoco Developer Portal.
            </p>
            <div>
              <label className="text-sm font-medium mb-1 block">Public Key</label>
              <input type="text" value={form.yocoPublicKey} onChange={(e) => setForm({ ...form, yocoPublicKey: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono"
                placeholder="pk_live_..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Secret Key</label>
              <input type="password" value={form.yocoSecretKey} onChange={(e) => setForm({ ...form, yocoSecretKey: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono"
                placeholder="sk_live_..." />
            </div>
            <div className="p-4 rounded-xl bg-[var(--muted-bg)] text-sm">
              <p className="font-semibold mb-1">Integration Status</p>
              <p className="text-[var(--muted)]">
                {form.yocoPublicKey && form.yocoSecretKey
                  ? 'Yoco keys configured. Live payments enabled.'
                  : 'Not configured. Bookings will be created without payment processing.'}
              </p>
            </div>
          </div>
        )}

        {tab === 'waba' && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><MessageSquare size={20} /> WhatsApp Business API</h2>
            <p className="text-sm text-[var(--muted)]">
              Connect your WhatsApp Business account to send automated booking confirmations and reminders.
            </p>
            <div>
              <label className="text-sm font-medium mb-1 block">API URL</label>
              <input type="url" value={form.wabaApiUrl} onChange={(e) => setForm({ ...form, wabaApiUrl: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono"
                placeholder="https://graph.facebook.com/v18.0" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Access Token</label>
              <input type="password" value={form.wabaApiToken} onChange={(e) => setForm({ ...form, wabaApiToken: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono"
                placeholder="EAA..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Phone Number ID</label>
              <input type="text" value={form.wabaPhoneNumberId} onChange={(e) => setForm({ ...form, wabaPhoneNumberId: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono"
                placeholder="1234567890" />
            </div>
            <div className="p-4 rounded-xl bg-[var(--muted-bg)] text-sm">
              <p className="font-semibold mb-1">Connection Status</p>
              <p className="text-[var(--muted)]">
                {form.wabaApiToken
                  ? 'WABA connected. WhatsApp messages enabled.'
                  : 'Not configured. Messages will be simulated.'}
              </p>
            </div>
          </div>
        )}

        {tab === 'social' && (
          <div className="space-y-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Globe size={20} /> Social Media Links</h2>
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Globe size={14} /> Facebook</label>
              <input type="url" value={form.socialMedia.facebook || ''} onChange={(e) => setForm({ ...form, socialMedia: { ...form.socialMedia, facebook: e.target.value } })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Link2 size={14} /> Instagram</label>
              <input type="url" value={form.socialMedia.instagram || ''} onChange={(e) => setForm({ ...form, socialMedia: { ...form.socialMedia, instagram: e.target.value } })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block flex items-center gap-1"><Hash size={14} /> Twitter / X</label>
              <input type="url" value={form.socialMedia.twitter || ''} onChange={(e) => setForm({ ...form, socialMedia: { ...form.socialMedia, twitter: e.target.value } })}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" placeholder="https://x.com/..." />
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="mt-6 flex items-center gap-3">
          <button onClick={handleSave} className="btn-primary">
            <Save size={16} /> Save Settings
          </button>
          {saved && (
            <span className="flex items-center gap-1 text-sm animate-fade-in" style={{ color: 'var(--green)' }}>
              <CheckCircle size={16} /> Saved successfully
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
