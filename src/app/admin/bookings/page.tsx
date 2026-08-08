'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiPut } from '@/lib/api';
import { Search, Filter, Eye, CheckCircle, XCircle, Clock, MoreVertical } from 'lucide-react';
import type { LessonPackage, Instructor } from '@/types';

interface Booking {
  id: string;
  studentName: string;
  packageId: string;
  instructorId: string;
  date: string;
  time: string;
  duration: number;
  amount: number;
  status: string;
  paymentStatus: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchData = async () => {
    try {
      const [b, p, i] = await Promise.all([
        apiFetch<Booking[]>('/api/bookings'),
        apiFetch<LessonPackage[]>('/api/packages'),
        apiFetch<Instructor[]>('/api/instructors'),
      ]);
      setBookings(b);
      setPackages(p);
      setInstructors(i);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatusChange = async (id: string, status: string) => {
    await apiPut('/api/bookings', { id, status });
    await fetchData();
  };

  const filtered = bookings.filter((b) => {
    const matchSearch = b.studentName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="text"
            placeholder="Search bookings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="glass-input rounded-xl px-4 py-2.5 text-sm outline-none"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((b) => {
          const pkg = packages.find((p) => p.id === b.packageId);
          const inst = instructors.find((i) => i.id === b.instructorId);
          return (
            <div key={b.id} className="glass rounded-2xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold">{b.studentName}</h3>
                    <span className={b.status === 'confirmed' ? 'badge-green' : b.status === 'pending' ? 'badge-yellow' : b.status === 'cancelled' ? 'badge-red' : 'badge-green'}>
                      {b.status}
                    </span>
                    <span className={b.paymentStatus === 'paid' ? 'badge-green' : 'badge-yellow'}>
                      {b.paymentStatus}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--muted)] mt-1">
                    {pkg?.name || 'Unknown Package'} &middot; {b.date} at {b.time} &middot; {b.duration} min
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    {inst ? `Instructor: ${inst.name}` : 'Unassigned'} &middot; R{b.amount}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {b.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(b.id, 'confirmed')}
                        className="w-8 h-8 rounded-lg bg-[var(--green)]/15 flex items-center justify-center hover:bg-[var(--green)]/25 transition-colors"
                        title="Confirm"
                      >
                        <CheckCircle size={16} style={{ color: 'var(--green)' }} />
                      </button>
                      <button
                        onClick={() => handleStatusChange(b.id, 'cancelled')}
                        className="w-8 h-8 rounded-lg bg-[var(--red)]/15 flex items-center justify-center hover:bg-[var(--red)]/25 transition-colors"
                        title="Cancel"
                      >
                        <XCircle size={16} style={{ color: 'var(--red)' }} />
                      </button>
                    </>
                  )}
                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(b.id, 'completed')}
                      className="btn-primary text-xs !py-1.5 !px-3"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center text-[var(--muted)]">
            No bookings found
          </div>
        )}
      </div>
    </div>
  );
}
