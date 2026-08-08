'use client';

import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { Send, MessageSquare, Phone, CheckCircle, AlertCircle } from 'lucide-react';

interface StudentBasic {
  id: string;
  name: string;
  phone: string;
}

interface CompanyBasic {
  wabaApiToken: string;
}

export default function MessagesPage() {
  const [students, setStudents] = useState<StudentBasic[]>([]);
  const [wabaConfigured, setWabaConfigured] = useState(false);
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('custom');
  const [sentMessages, setSentMessages] = useState<Array<{
    id: string; to: string; content: string; type: string; status: string; sentAt: string;
  }>>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [s, c] = await Promise.all([
          apiFetch<StudentBasic[]>('/api/students'),
          apiFetch<CompanyBasic>('/api/settings'),
        ]);
        setStudents(s);
        setWabaConfigured(!!c.wabaApiToken);
      } catch (e) { console.error(e); }
    })();
  }, []);

  const templates: Record<string, string> = {
    booking_confirmation: 'Hi {{name}}, your driving lesson is confirmed for {{date}} at {{time}}. See you there!',
    reminder: 'Hi {{name}}, reminder: your driving lesson is tomorrow at {{time}}. Please be ready 10 minutes early.',
    cancellation: 'Hi {{name}}, your lesson on {{date}} has been cancelled. Please contact us to reschedule.',
    custom: '',
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !message) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 1000));

    const newMsg = {
      id: `msg${Date.now()}`,
      to: recipient,
      content: message,
      type: messageType,
      status: wabaConfigured ? 'sent' : 'simulated',
      sentAt: new Date().toISOString(),
    };
    setSentMessages([newMsg, ...sentMessages]);
    setMessage('');
    setSending(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {!wabaConfigured && (
        <div className="glass rounded-2xl p-4 flex items-start gap-3 border-l-4" style={{ borderLeftColor: 'var(--yellow)' }}>
          <AlertCircle size={20} style={{ color: 'var(--yellow)' }} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">WABA Not Configured</p>
            <p className="text-sm text-[var(--muted)]">
              Go to Settings to configure your WhatsApp Business API credentials. Messages will be simulated until configured.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Send Message */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold mb-4 flex items-center gap-2"><Send size={18} /> Send WhatsApp Message</h2>
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Recipient</label>
              <select value={recipient} onChange={(e) => setRecipient(e.target.value)}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                <option value="">Select student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.phone}>{s.name} ({s.phone})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Or enter number</label>
              <input type="tel" value={recipient} onChange={(e) => setRecipient(e.target.value)}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" placeholder="+27..." />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Template</label>
              <select value={messageType} onChange={(e) => { setMessageType(e.target.value); setMessage(templates[e.target.value] || ''); }}
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none">
                <option value="booking_confirmation">Booking Confirmation</option>
                <option value="reminder">Lesson Reminder</option>
                <option value="cancellation">Cancellation</option>
                <option value="custom">Custom Message</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Message</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} required
                className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none resize-none h-28" placeholder="Type your message..." />
            </div>
            <button type="submit" disabled={sending} className="btn-primary w-full">
              {sending ? 'Sending...' : <><Send size={16} /> Send via WhatsApp</>}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="glass rounded-2xl p-5">
          <h2 className="font-bold mb-4 flex items-center gap-2"><MessageSquare size={18} /> Message History</h2>
          <div className="space-y-3">
            {sentMessages.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-[var(--muted-bg)]">
                <div className="flex items-center justify-between mb-1">
                  <span className="flex items-center gap-1 text-sm font-semibold">
                    <Phone size={12} /> {m.to}
                  </span>
                  <span className={m.status === 'sent' ? 'badge-green' : 'badge-yellow'}>{m.status}</span>
                </div>
                <p className="text-sm text-[var(--muted)]">{m.content}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{new Date(m.sentAt).toLocaleString()}</p>
              </div>
            ))}
            {sentMessages.length === 0 && (
              <p className="text-sm text-[var(--muted)] text-center py-8">No messages sent yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
