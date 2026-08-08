'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPost, apiPut, apiDelete } from '@/lib/api';
import { Search, Plus, X, UserPlus, Phone, Mail, FileText } from 'lucide-react';
import type { Student } from '@/types';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({
    name: '', phone: '', email: '', idNumber: '',
    learnerPermitNumber: '', learnerPermitExpiry: '', medicalCertExpiry: '', notes: '',
  });

  const fetchStudents = async () => {
    try {
      const data = await apiFetch<Student[]>('/api/students');
      setStudents(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStudents(); }, []);

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditing(null);
    setForm({ name: '', phone: '', email: '', idNumber: '', learnerPermitNumber: '', learnerPermitExpiry: '', medicalCertExpiry: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      name: s.name, phone: s.phone, email: s.email, idNumber: s.idNumber,
      learnerPermitNumber: s.learnerPermitNumber || '', learnerPermitExpiry: s.learnerPermitExpiry || '',
      medicalCertExpiry: s.medicalCertExpiry || '', notes: s.notes,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await apiPut('/api/students', { id: editing.id, ...form });
    } else {
      await apiPost('/api/students', {
        id: `s${Date.now()}`,
        ...form,
        enrolledPackages: [],
        completedLessons: 0,
        totalLessons: 0,
        status: 'active',
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }
    setShowForm(false);
    await fetchStudents();
  };

  const handleDelete = async (id: string) => {
    await apiDelete('/api/students', id);
    setShowForm(false);
    await fetchStudents();
  };

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
          />
        </div>
        <button onClick={openNew} className="btn-primary text-sm">
          <UserPlus size={16} /> Add Student
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="glass rounded-2xl p-4 cursor-pointer hover:scale-[1.01] transition-transform" onClick={() => openEdit(s)}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-[var(--green)]/20 flex items-center justify-center text-lg font-bold" style={{ color: 'var(--green)' }}>
                {s.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold truncate">{s.name}</h3>
                <span className={s.status === 'active' ? 'badge-green' : s.status === 'completed' ? 'badge-yellow' : 'badge-red'}>{s.status}</span>
              </div>
            </div>
            <div className="space-y-1 text-sm text-[var(--muted)]">
              <p className="flex items-center gap-2"><Phone size={12} /> {s.phone}</p>
              <p className="flex items-center gap-2"><Mail size={12} /> {s.email}</p>
              {s.learnerPermitNumber && (
                <p className="flex items-center gap-2"><FileText size={12} /> LP: {s.learnerPermitNumber}</p>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-[var(--muted)]">Progress</span>
              <span className="text-xs font-semibold">{s.completedLessons}/{s.totalLessons}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[var(--muted-bg)] mt-1">
              <div className="h-full rounded-full" style={{ width: `${s.totalLessons ? (s.completedLessons / s.totalLessons) * 100 : 0}%`, background: 'var(--green)' }} />
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass rounded-2xl p-8 text-center text-[var(--muted)]">No students found</div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-[var(--overlay)]" />
          <div className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
              <h3 className="font-bold text-lg">{editing ? 'Edit Student' : 'Add Student'}</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {[
                { label: 'Full Name', key: 'name', type: 'text', required: true },
                { label: 'Phone', key: 'phone', type: 'tel', required: true },
                { label: 'Email', key: 'email', type: 'email', required: true },
                { label: 'ID Number', key: 'idNumber', type: 'text', required: true },
                { label: 'Learner Permit No.', key: 'learnerPermitNumber', type: 'text' },
                { label: 'Learner Permit Expiry', key: 'learnerPermitExpiry', type: 'date' },
                { label: 'Medical Cert Expiry', key: 'medicalCertExpiry', type: 'date' },
              ].map(({ label, key, type, required }) => (
                <div key={key}>
                  <label className="text-sm font-medium mb-1 block">{label}</label>
                  <input
                    type={type}
                    required={required}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)]"
                  />
                </div>
              ))}
              <div>
                <label className="text-sm font-medium mb-1 block">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--green)] resize-none h-20"
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary flex-1">{editing ? 'Save Changes' : 'Add Student'}</button>
                {editing && (
                  <button type="button" onClick={() => handleDelete(editing.id)} className="btn-danger">
                    Delete
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
