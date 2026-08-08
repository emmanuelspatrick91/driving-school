'use client';

import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { DollarSign, TrendingUp } from 'lucide-react';

interface Payment {
  id: string;
  reference: string;
  studentName: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
}

interface PaymentsResponse {
  payments: Payment[];
  stats: { revenue: number; monthlyRevenue: number };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState({ revenue: 0, monthlyRevenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<PaymentsResponse>('/api/payments');
        setPayments(data.payments);
        setStats(data.stats);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="stat-card">
          <DollarSign size={20} style={{ color: 'var(--green)' }} />
          <p className="text-2xl font-bold mt-2">R{stats.revenue.toLocaleString()}</p>
          <p className="text-xs text-[var(--muted)]">Total Revenue</p>
        </div>
        <div className="stat-card">
          <TrendingUp size={20} style={{ color: 'var(--yellow)' }} />
          <p className="text-2xl font-bold mt-2">R{stats.monthlyRevenue.toLocaleString()}</p>
          <p className="text-xs text-[var(--muted)]">This Month</p>
        </div>
        <div className="stat-card">
          <DollarSign size={20} style={{ color: 'var(--green)' }} />
          <p className="text-2xl font-bold mt-2">{payments.length}</p>
          <p className="text-xs text-[var(--muted)]">Transactions</p>
        </div>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--card-border)]">
                <th className="text-left p-4 font-semibold">Reference</th>
                <th className="text-left p-4 font-semibold">Student</th>
                <th className="text-left p-4 font-semibold">Amount</th>
                <th className="text-left p-4 font-semibold">Method</th>
                <th className="text-left p-4 font-semibold">Status</th>
                <th className="text-left p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-[var(--card-border)] last:border-0">
                  <td className="p-4 font-mono text-xs">{p.reference}</td>
                  <td className="p-4">{p.studentName}</td>
                  <td className="p-4 font-semibold">R{p.amount}</td>
                  <td className="p-4 capitalize">{p.method}</td>
                  <td className="p-4">
                    <span className={p.status === 'completed' ? 'badge-green' : p.status === 'failed' ? 'badge-red' : 'badge-yellow'}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-[var(--muted)]">{p.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {payments.length === 0 && (
          <div className="p-8 text-center text-[var(--muted)]">No payments recorded</div>
        )}
      </div>
    </div>
  );
}
