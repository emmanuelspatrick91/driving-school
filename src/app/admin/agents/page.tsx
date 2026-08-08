'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch, apiPost, apiPut, apiDelete } from '@/lib/api';
import { ScrollReveal, StaggerContainer, StaggerChild } from '@/components/ScrollReveal';
import {
  Search, Plus, X, Copy, CheckCircle, DollarSign, Users, Link2, TrendingUp,
  Gift, Phone, Mail, ExternalLink, Ban, Play,
} from 'lucide-react';
import type { ReferralAgent } from '@/types';

export default function AgentsPage() {
  const [agents, setAgents] = useState<ReferralAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ReferralAgent | null>(null);
  const [viewAgent, setViewAgent] = useState<ReferralAgent | null>(null);
  const [copied, setCopied] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', code: '', commissionRate: '10' });

  const fetchAgents = async () => {
    try {
      const data = await apiFetch<ReferralAgent[]>('/api/agents');
      setAgents(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAgents(); }, []);

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) || a.code.toLowerCase().includes(search.toLowerCase())
  );

  const totalEarnings = agents.reduce((sum, a) => sum + a.totalEarnings, 0);
  const totalPending = agents.reduce((sum, a) => sum + a.pendingPayout, 0);
  const totalReferrals = agents.reduce((sum, a) => sum + a.totalReferrals, 0);

  const openNew = () => {
    setEditing(null);
    const randomCode = `REF${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    setForm({ name: '', phone: '', email: '', code: randomCode, commissionRate: '10' });
    setShowForm(true);
  };

  const openEdit = (a: ReferralAgent) => {
    setEditing(a);
    setForm({ name: a.name, phone: a.phone, email: a.email, code: a.code, commissionRate: String(a.commissionRate) });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await apiPut('/api/agents', { id: editing.id, name: form.name, phone: form.phone, email: form.email, code: form.code.toUpperCase(), commissionRate: Number(form.commissionRate) });
    } else {
      await apiPost('/api/agents', {
        id: `ag${Date.now()}`, name: form.name, phone: form.phone, email: form.email,
        code: form.code.toUpperCase(), commissionRate: Number(form.commissionRate),
        totalReferrals: 0, totalEarnings: 0, pendingPayout: 0, paidOut: 0,
        status: 'active', createdAt: new Date().toISOString().slice(0, 10), referrals: [],
      });
    }
    setShowForm(false);
    await fetchAgents();
  };

  const handleDelete = async (id: string) => {
    await apiDelete('/api/agents', id);
    setShowForm(false);
    await fetchAgents();
  };

  const handleToggleStatus = async (agent: ReferralAgent) => {
    await apiPut('/api/agents', { id: agent.id, status: agent.status === 'active' ? 'suspended' : 'active' });
    await fetchAgents();
  };

  const handleMarkReferralPaid = async (agentId: string, referralId: string) => {
    await apiPut('/api/agents', { id: agentId, referralId, referralStatus: 'paid' });
    const updatedAgents = await apiFetch<ReferralAgent[]>('/api/agents');
    setAgents(updatedAgents);
    const updated = updatedAgents.find((a) => a.id === agentId);
    if (updated) setViewAgent(updated);
  };

  const copyLink = (code: string) => {
    const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${code}`;
    navigator.clipboard.writeText(url);
    setCopied(code);
    setTimeout(() => setCopied(''), 2000);
  };

  if (loading) return <div className="flex items-center justify-center py-20 text-[var(--muted)]">Loading...</div>;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 gap-3" stagger={0.08}>
        {[
          { label: 'Total Agents', value: agents.length, icon: Users, color: 'var(--green)' },
          { label: 'Total Referrals', value: totalReferrals, icon: Gift, color: 'var(--yellow)' },
          { label: 'Total Earned', value: `R${totalEarnings.toLocaleString()}`, icon: TrendingUp, color: 'var(--green)' },
          { label: 'Pending Payouts', value: `R${totalPending.toLocaleString()}`, icon: DollarSign, color: 'var(--red)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <StaggerChild key={label}>
            <div className="stat-card">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2" style={{ background: `${color}20` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-[var(--muted)]">{label}</p>
            </div>
          </StaggerChild>
        ))}
      </StaggerContainer>

      {/* Search + Add */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input type="text" placeholder="Search agents or codes..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none" />
        </div>
        <button onClick={openNew} className="btn-primary text-sm"><Plus size={16} /> Add Agent</button>
      </div>

      {/* Agent Cards */}
      <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" stagger={0.08}>
        {filtered.map((agent) => (
          <StaggerChild key={agent.id}>
            <div className="glass-3d rounded-2xl p-5 group">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
                    style={{ background: 'var(--glow)', color: 'var(--green)' }}
                  >
                    {agent.name.split(' ').map((n) => n[0]).join('')}
                  </motion.div>
                  <div>
                    <h3 className="font-bold">{agent.name}</h3>
                    <span className={agent.status === 'active' ? 'badge-green' : 'badge-red'}>{agent.status}</span>
                  </div>
                </div>
              </div>

              {/* Referral Code + Copy */}
              <div className="glass rounded-xl p-3 mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">Referral Code</p>
                  <p className="font-mono font-bold text-lg" style={{ color: 'var(--green)' }}>{agent.code}</p>
                </div>
                <button
                  onClick={() => copyLink(agent.code)}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center hover:scale-110 transition-transform"
                  title="Copy referral link"
                >
                  {copied === agent.code ? <CheckCircle size={16} style={{ color: 'var(--green)' }} /> : <Copy size={16} />}
                </button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div className="glass rounded-lg p-2">
                  <p className="text-lg font-bold">{agent.totalReferrals}</p>
                  <p className="text-[10px] text-[var(--muted)]">Referrals</p>
                </div>
                <div className="glass rounded-lg p-2">
                  <p className="text-lg font-bold">{agent.commissionRate}%</p>
                  <p className="text-[10px] text-[var(--muted)]">Commission</p>
                </div>
                <div className="glass rounded-lg p-2">
                  <p className="text-lg font-bold" style={{ color: 'var(--green)' }}>R{agent.totalEarnings.toLocaleString()}</p>
                  <p className="text-[10px] text-[var(--muted)]">Earned</p>
                </div>
              </div>

              {/* Payout Info */}
              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-[var(--muted)]">Pending: <strong style={{ color: 'var(--yellow)' }}>R{agent.pendingPayout.toLocaleString()}</strong></span>
                <span className="text-[var(--muted)]">Paid: <strong style={{ color: 'var(--green)' }}>R{agent.paidOut.toLocaleString()}</strong></span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={() => setViewAgent(agent)} className="btn-secondary flex-1 text-xs !py-2">
                  <ExternalLink size={14} /> View
                </button>
                <button onClick={() => openEdit(agent)} className="btn-secondary text-xs !py-2">
                  Edit
                </button>
                <button
                  onClick={() => handleToggleStatus(agent)}
                  className={`text-xs !py-2 ${agent.status === 'active' ? 'btn-danger' : 'btn-primary'}`}
                  title={agent.status === 'active' ? 'Suspend' : 'Activate'}
                >
                  {agent.status === 'active' ? <Ban size={14} /> : <Play size={14} />}
                </button>
              </div>
            </div>
          </StaggerChild>
        ))}
      </StaggerContainer>

      {filtered.length === 0 && (
        <div className="glass-3d rounded-2xl p-12 text-center text-[var(--muted)]">
          <Gift size={48} className="mx-auto mb-4 opacity-30" />
          <p>No referral agents found</p>
        </div>
      )}

      {/* Agent Detail Modal */}
      <AnimatePresence>
        {viewAgent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setViewAgent(null)}
          >
            <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" />
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative glass-strong w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
                <h3 className="font-bold text-lg">{viewAgent.name} — Referrals</h3>
                <button onClick={() => setViewAgent(null)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center">
                  <X size={16} />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Agent summary */}
                <div className="glass-3d rounded-xl p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold" style={{ background: 'var(--glow)', color: 'var(--green)' }}>
                    {viewAgent.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{viewAgent.name}</p>
                    <p className="text-sm text-[var(--muted)]">{viewAgent.email} &middot; {viewAgent.phone}</p>
                    <p className="text-sm mt-1">Code: <strong className="font-mono" style={{ color: 'var(--green)' }}>{viewAgent.code}</strong> &middot; {viewAgent.commissionRate}% commission</p>
                  </div>
                </div>

                {/* Referrals list */}
                <h4 className="font-semibold">Referral History ({viewAgent.referrals.length})</h4>
                {viewAgent.referrals.length === 0 ? (
                  <p className="text-sm text-[var(--muted)] text-center py-6">No referrals yet</p>
                ) : (
                  <div className="space-y-2">
                    {viewAgent.referrals.map((r) => (
                      <div key={r.id} className="glass rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-sm">{r.studentName}</p>
                          <p className="text-xs text-[var(--muted)]">{r.packageName} &middot; R{r.amount.toLocaleString()}</p>
                          <p className="text-xs text-[var(--muted)]">{r.createdAt}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm" style={{ color: 'var(--green)' }}>R{r.commission}</p>
                          <span className={r.status === 'paid' ? 'badge-green' : r.status === 'confirmed' ? 'badge-yellow' : 'badge-red'}>
                            {r.status}
                          </span>
                          {r.status === 'confirmed' && (
                            <button
                              onClick={() => handleMarkReferralPaid(viewAgent.id, r.id)}
                              className="block mt-1 text-xs underline"
                              style={{ color: 'var(--green)' }}
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowForm(false)}
          >
            <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" />
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
                <h3 className="font-bold text-lg">{editing ? 'Edit Agent' : 'Add Referral Agent'}</h3>
                <button onClick={() => setShowForm(false)} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center"><X size={16} /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {[
                  { label: 'Full Name', key: 'name', type: 'text', icon: Users },
                  { label: 'Phone', key: 'phone', type: 'tel', icon: Phone },
                  { label: 'Email', key: 'email', type: 'email', icon: Mail },
                ].map(({ label, key, type, icon: Icon }) => (
                  <div key={key}>
                    <label className="text-sm font-medium mb-1 flex items-center gap-1"><Icon size={14} /> {label}</label>
                    <input type={type} required value={form[key as keyof typeof form]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Referral Code</label>
                    <input type="text" required value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none font-mono" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Commission %</label>
                    <input type="number" required min="1" max="50" value={form.commissionRate}
                      onChange={(e) => setForm({ ...form, commissionRate: e.target.value })}
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Create Agent'}</button>
                  {editing && (
                    <button type="button" onClick={() => handleDelete(editing.id)} className="btn-danger">Delete</button>
                  )}
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
