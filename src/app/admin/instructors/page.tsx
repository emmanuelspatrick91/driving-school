'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPost, apiPut, apiDelete } from '@/lib/api';
import { Search, Plus, X, Star, Phone, Mail } from 'lucide-react';
import type { Instructor } from '@/types';

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Instructor | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', licenseNumber: '', specializations: '', photo: '',
  });

  const fetchInstructors = async () => {
    try {
      const data = await apiFetch<Instructor[]>('/api/instructors');
      setInstructors(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInstructors(); }, []);

  const filtered = instructors.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', phone: '', email: '', licenseNumber: '', specializations: '', photo: '' });
    setShowForm(true);
  };

  const openEdit = (i: Instructor) => {
    setEditing(i);
    setForm({
      name: i.name, phone: i.phone, email: i.email,
      licenseNumber: i.licenseNumber, specializations: i.specializations.join(', '), photo: i.photo || '',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name, phone: form.phone, email: form.email,
      licenseNumber: form.licenseNumber, photo: form.photo,
      specializations: form.specializations.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (editing) {
      await apiPut('/api/instructors', { id: editing.id, ...data });
    } else {
      await apiPost('/api/instructors', {
        id: `i${Date.now()}`,
        ...data,
        rating: 0,
        totalLessons: 0,
        availability: {},
        assignedVehicles: [],
        status: 'active',
      });
    }
    setShowForm(false);
    await fetchInstructors();
  };

  const handleDelete = async (id: string) => {
    await apiDelete('/api/instructors', id);
    setShowForm(false);
    await fetchInstructors();
  };

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input type="text" placeholder="Search instructors..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none" />
        </div>
        <button onClick={openNew} className="btn-primary text-sm"><Plus size={16} /> Add Instructor</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((inst) => (
          <div key={inst.id} className="glass rounded-2xl p-5 cursor-pointer hover:scale-[1.01] transition-transform" onClick={() => openEdit(inst)}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-14 rounded-full bg-[var(--green)]/20 flex items-center justify-center text-xl font-bold" style={{ color: 'var(--green)' }}>
                {inst.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <h3 className="font-bold">{inst.name}</h3>
                <span className={inst.status === 'active' ? 'badge-green' : 'badge-red'}>{inst.status}</span>
              </div>
            </div>
            <p className="text-sm text-[var(--muted)] mb-2">{inst.specializations.join(' · ')}</p>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <Star size={14} fill="var(--yellow)" style={{ color: 'var(--yellow)' }} /> {inst.rating}
              </span>
              <span className="text-[var(--muted)]">{inst.totalLessons} lessons</span>
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--card-border)] space-y-1 text-sm text-[var(--muted)]">
              <p className="flex items-center gap-2"><Phone size={12} /> {inst.phone}</p>
              <p className="flex items-center gap-2"><Mail size={12} /> {inst.email}</p>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-[var(--overlay)]" />
          <div className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
              <h3 className="font-bold text-lg">{editing ? 'Edit Instructor' : 'Add Instructor'}</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {[
                { label: 'Full Name', key: 'name', type: 'text' },
                { label: 'Phone', key: 'phone', type: 'tel' },
                { label: 'Email', key: 'email', type: 'email' },
                { label: 'License Number', key: 'licenseNumber', type: 'text' },
                { label: 'Specializations (comma separated)', key: 'specializations', type: 'text' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="text-sm font-medium mb-1 block">{label}</label>
                  <input type={type} required value={form[key as keyof typeof form] as string}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" />
                </div>
              ))}
              <div>
                <label className="text-sm font-medium mb-1 block">Photo URL</label>
                <input type="url" value={form.photo}
                  onChange={(e) => setForm({ ...form, photo: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]"
                  placeholder="https://example.com/photo.jpg" />
                {form.photo && (
                  <div className="mt-2 flex items-center gap-3">
                    <img src={form.photo} alt="Photo preview" className="h-14 w-14 rounded-full object-cover" />
                    <span className="text-xs text-[var(--muted)]">Preview</span>
                  </div>
                )}
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Add Instructor'}</button>
                {editing && (
                  <button type="button" onClick={() => handleDelete(editing.id)} className="btn-danger">Delete</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
