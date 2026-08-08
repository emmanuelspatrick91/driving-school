'use client';

import { useState, useEffect } from 'react';
import {
  Users, Calendar, DollarSign, TrendingUp, Star, Clock, CheckCircle, AlertCircle,
} from 'lucide-react';

interface Booking {
  id: string;
  studentName: string;
  date: string;
  time: string;
  status: string;
}

interface DashboardData {
  totalStudents: number;
  activeInstructors: number;
  totalBookings: number;
  totalRevenue: number;
  pendingBookings: number;
  totalVehicles: number;
  totalAgents: number;
  recentBookings: Booking[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch dashboard data');
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[var(--green)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[var(--muted)]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <AlertCircle size={32} style={{ color: 'var(--red, #ef4444)' }} className="mx-auto" />
          <p className="text-sm text-[var(--muted)]">{error || 'Failed to load dashboard'}</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Students', value: data.totalStudents, icon: Users, color: 'var(--green)' },
    { label: 'Active Bookings', value: data.totalBookings, icon: Calendar, color: 'var(--yellow)' },
    { label: 'Revenue (ZAR)', value: `R${data.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'var(--green)' },
    { label: 'Completion Rate', value: '85%', icon: TrendingUp, color: 'var(--green)' },
    { label: 'Pending Bookings', value: data.pendingBookings, icon: Clock, color: 'var(--yellow)' },
    { label: 'Average Rating', value: '4.5', icon: Star, color: 'var(--yellow)' },
  ];

  const recentBookings = data.recentBookings.slice(-5).reverse();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-[var(--muted)] mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold mb-4">Recent Bookings</h2>
          <div className="space-y-3">
            {recentBookings.map((b) => (
              <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted-bg)]">
                <div>
                  <p className="font-semibold text-sm">{b.studentName}</p>
                  <p className="text-xs text-[var(--muted)]">{b.date} at {b.time}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={b.status === 'confirmed' ? 'badge-green' : b.status === 'pending' ? 'badge-yellow' : 'badge-red'}>
                    {b.status}
                  </span>
                </div>
              </div>
            ))}
            {recentBookings.length === 0 && (
              <p className="text-sm text-[var(--muted)] text-center py-4">No bookings yet</p>
            )}
          </div>
        </div>

        {/* Active Instructors Summary */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold mb-4">Overview</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted-bg)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--green)]/20 flex items-center justify-center">
                  <Users size={16} style={{ color: 'var(--green)' }} />
                </div>
                <div>
                  <p className="font-semibold text-sm">Active Instructors</p>
                  <p className="text-xs text-[var(--muted)]">Currently active</p>
                </div>
              </div>
              <p className="text-lg font-bold">{data.activeInstructors}</p>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted-bg)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--yellow)]/20 flex items-center justify-center">
                  <Calendar size={16} style={{ color: 'var(--yellow)' }} />
                </div>
                <div>
                  <p className="font-semibold text-sm">Total Vehicles</p>
                  <p className="text-xs text-[var(--muted)]">In fleet</p>
                </div>
              </div>
              <p className="text-lg font-bold">{data.totalVehicles}</p>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--muted-bg)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[var(--green)]/20 flex items-center justify-center">
                  <Users size={16} style={{ color: 'var(--green)' }} />
                </div>
                <div>
                  <p className="font-semibold text-sm">Total Agents</p>
                  <p className="text-xs text-[var(--muted)]">Registered agents</p>
                </div>
              </div>
              <p className="text-lg font-bold">{data.totalAgents}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
