'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPost, apiPut, apiDelete } from '@/lib/api';
import { Search, Plus, X, Car, Wrench, CheckCircle } from 'lucide-react';
import type { Vehicle } from '@/types';

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState({
    name: '', type: 'sedan' as Vehicle['type'], transmission: 'manual' as Vehicle['transmission'],
    plateNumber: '', image: '', status: 'available' as Vehicle['status'],
  });

  const fetchVehicles = async () => {
    try {
      const data = await apiFetch<Vehicle[]>('/api/vehicles');
      setVehicles(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVehicles(); }, []);

  const filtered = vehicles.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()) || v.plateNumber.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', type: 'sedan', transmission: 'manual', plateNumber: '', image: '', status: 'available' });
    setShowForm(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setForm({ name: v.name, type: v.type, transmission: v.transmission, plateNumber: v.plateNumber, image: v.image, status: v.status });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await apiPut('/api/vehicles', { id: editing.id, ...form });
    } else {
      await apiPost('/api/vehicles', { id: `v${Date.now()}`, ...form });
    }
    setShowForm(false);
    await fetchVehicles();
  };

  const handleDelete = async (id: string) => {
    await apiDelete('/api/vehicles', id);
    setShowForm(false);
    await fetchVehicles();
  };

  const statusIcon = (s: Vehicle['status']) => {
    if (s === 'available') return <CheckCircle size={14} style={{ color: 'var(--green)' }} />;
    if (s === 'in-use') return <Car size={14} style={{ color: 'var(--yellow)' }} />;
    return <Wrench size={14} style={{ color: 'var(--red)' }} />;
  };

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input type="text" placeholder="Search vehicles..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none" />
        </div>
        <button onClick={openNew} className="btn-primary text-sm"><Plus size={16} /> Add Vehicle</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((v) => (
          <div key={v.id} className="glass rounded-2xl overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform" onClick={() => openEdit(v)}>
            {v.image ? (
              <img src={v.image} alt={v.name} className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-[var(--muted-bg)] flex items-center justify-center">
                <Car size={48} className="text-[var(--muted)]" />
              </div>
            )}
            <div className="p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">{v.name}</h3>
                <span className={v.status === 'available' ? 'badge-green' : v.status === 'in-use' ? 'badge-yellow' : 'badge-red'}>
                  {statusIcon(v.status)} {v.status}
                </span>
              </div>
              <p className="text-sm text-[var(--muted)] mt-1">{v.plateNumber} · {v.transmission} · {v.type}</p>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-[var(--overlay)]" />
          <div className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
              <h3 className="font-bold text-lg">{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Vehicle Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Vehicle['type'] })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                    <option value="sedan">Sedan</option>
                    <option value="hatchback">Hatchback</option>
                    <option value="suv">SUV</option>
                    <option value="truck">Truck</option>
                    <option value="motorcycle">Motorcycle</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Transmission</label>
                  <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value as Vehicle['transmission'] })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                    <option value="manual">Manual</option>
                    <option value="automatic">Automatic</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Plate Number</label>
                <input type="text" required value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Image URL</label>
                <input type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]" placeholder="https://..." />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Vehicle['status'] })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                  <option value="available">Available</option>
                  <option value="in-use">In Use</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Add Vehicle'}</button>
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
