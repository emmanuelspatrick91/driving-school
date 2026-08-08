'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPost, apiPut, apiDelete } from '@/lib/api';
import { Search, Plus, X, Star, Clock, Calendar } from 'lucide-react';
import type { LessonPackage, Vehicle } from '@/types';

export default function PackagesPage() {
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LessonPackage | null>(null);
  const [form, setForm] = useState({
    name: '', description: '', price: '', lessons: '', duration: '', image: '',
    vehicleType: 'sedan' as Vehicle['type'], transmission: 'manual' as Vehicle['transmission'],
    features: '', popular: false,
  });

  const fetchPackages = async () => {
    try {
      const data = await apiFetch<LessonPackage[]>('/api/packages');
      setPackages(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPackages(); }, []);

  const filtered = packages.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', description: '', price: '', lessons: '', duration: '', image: '', vehicleType: 'sedan', transmission: 'manual', features: '', popular: false });
    setShowForm(true);
  };

  const openEdit = (p: LessonPackage) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description, price: String(p.price), lessons: String(p.lessons),
      duration: String(p.duration), image: p.image, vehicleType: p.vehicleType, transmission: p.transmission,
      features: p.features.join(', '), popular: !!p.popular,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name, description: form.description, price: Number(form.price),
      lessons: Number(form.lessons), duration: Number(form.duration), image: form.image,
      vehicleType: form.vehicleType, transmission: form.transmission,
      features: form.features.split(',').map((f) => f.trim()).filter(Boolean),
      popular: form.popular,
    };
    if (editing) {
      await apiPut('/api/packages', { id: editing.id, ...data });
    } else {
      await apiPost('/api/packages', { id: `pkg${Date.now()}`, ...data });
    }
    setShowForm(false);
    await fetchPackages();
  };

  const handleDelete = async (id: string) => {
    await apiDelete('/api/packages', id);
    setShowForm(false);
    await fetchPackages();
  };

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input type="text" placeholder="Search packages..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none" />
        </div>
        <button onClick={openNew} className="btn-primary text-sm"><Plus size={16} /> Add Package</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((p) => (
          <div key={p.id} className="glass rounded-2xl overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform" onClick={() => openEdit(p)}>
            <div className="relative h-40">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
              {p.popular && <span className="absolute top-3 right-3 badge-yellow flex items-center gap-1"><Star size={12} /> Popular</span>}
            </div>
            <div className="p-4">
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-sm text-[var(--muted)] mt-1 line-clamp-2">{p.description}</p>
              <div className="flex items-center gap-3 mt-2 text-sm text-[var(--muted)]">
                <span className="flex items-center gap-1"><Calendar size={12} /> {p.lessons}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {p.duration} min</span>
              </div>
              <p className="text-xl font-bold mt-2" style={{ color: 'var(--green)' }}>R{p.price.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-[var(--overlay)]" />
          <div className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
              <h3 className="font-bold text-lg">{editing ? 'Edit Package' : 'Add Package'}</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Package Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none resize-none h-20 focus:ring-2 focus:ring-[var(--green)]" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Price (R)</label>
                  <input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Lessons</label>
                  <input type="number" required value={form.lessons} onChange={(e) => setForm({ ...form, lessons: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Duration</label>
                  <input type="number" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" placeholder="min" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Image URL</label>
                <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Vehicle Type</label>
                  <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value as Vehicle['type'] })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                    <option value="sedan">Sedan</option><option value="hatchback">Hatchback</option>
                    <option value="suv">SUV</option><option value="truck">Truck</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Transmission</label>
                  <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value as Vehicle['transmission'] })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                    <option value="manual">Manual</option><option value="automatic">Automatic</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Features (comma separated)</label>
                <input type="text" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                  className="rounded" /> Mark as Popular
              </label>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Add Package'}</button>
                {editing && <button type="button" onClick={() => handleDelete(editing.id)} className="btn-danger">Delete</button>}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
