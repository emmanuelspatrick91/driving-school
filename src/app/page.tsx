'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ScrollReveal, StaggerContainer, StaggerChild } from '@/components/ScrollReveal';
import {
  Car, Phone, Mail, MapPin, Star, Clock, Users, CheckCircle, ChevronRight,
  Shield, Award, Calendar, X, Send, Globe, Link2, Hash, Sparkles, Gift,
} from 'lucide-react';

interface Package { id: string; name: string; description: string; price: number; lessons: number; duration: number; image: string; vehicleType: string; transmission: string; features: string[]; popular: boolean; }
interface Instructor { id: string; name: string; photo: string; phone: string; email: string; specializations: string[]; rating: number; totalLessons: number; status: string; }
interface Agent { id: string; name: string; code: string; status: string; }
interface Company { name: string; logo: string; address: string; phone: string; email: string; website: string; description: string; facebook: string; instagram: string; twitter: string; tiktok: string; heroImage?: string; galleryImage1?: string; galleryImage2?: string; galleryImage3?: string; galleryImage4?: string; }

export default function LandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ background: 'var(--background)' }} />}>
      <LandingPageInner />
    </Suspense>
  );
}

function LandingPageInner() {
  const searchParams = useSearchParams();
  const [company, setCompany] = useState<Company>({ name: 'DriveRight Academy', logo: '', address: '', phone: '', email: '', website: '', description: '', facebook: '', instagram: '', twitter: '', tiktok: '' });
  const [packages, setPackages] = useState<Package[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', email: '', date: '', time: '' });
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [referralAgent, setReferralAgent] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(setCompany).catch(() => {});
    fetch('/api/packages').then(r => r.json()).then(setPackages).catch(() => {});
    fetch('/api/instructors').then(r => r.json()).then(setInstructors).catch(() => {});
    fetch('/api/agents').then(r => r.json()).then(setAgents).catch(() => {});
  }, []);

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref && agents.length > 0) {
      const agent = agents.find((a) => a.code.toLowerCase() === ref.toLowerCase() && a.status === 'active');
      if (agent) {
        setReferralCode(ref.toUpperCase());
        setReferralAgent(agent.name);
      }
    }
  }, [searchParams, agents]);

  const pkg = packages.find((p) => p.id === selectedPkg);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkg) return;
    setBookingLoading(true);

    try {
      const bookingRes = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: bookingForm.name,
          studentPhone: bookingForm.phone,
          studentEmail: bookingForm.email,
          packageId: pkg.id,
          date: bookingForm.date,
          time: bookingForm.time,
          duration: pkg.duration,
          amount: pkg.price,
          referralCode: referralCode || undefined,
        }),
      });
      const booking = await bookingRes.json();

      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: pkg.price,
          metadata: { bookingId: booking.id, studentName: bookingForm.name, package: pkg.name },
        }),
      });
      const checkout = await checkoutRes.json();

      if (checkout.checkoutUrl) {
        window.location.href = checkout.checkoutUrl;
      } else {
        setBookingSubmitted(true);
        setBookingLoading(false);
      }
    } catch {
      setBookingSubmitted(true);
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Floating Orbs */}
      <div className="orb orb-green" style={{ width: 400, height: 400, top: '-5%', right: '-10%', animationDelay: '0s' }} />
      <div className="orb orb-yellow" style={{ width: 300, height: 300, top: '30%', left: '-8%', animationDelay: '5s' }} />
      <div className="orb orb-red" style={{ width: 250, height: 250, bottom: '10%', right: '5%', animationDelay: '10s' }} />
      <div className="orb orb-green" style={{ width: 200, height: 200, bottom: '40%', left: '15%', animationDelay: '15s' }} />

      {/* Hero */}
      <header className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{
            backgroundImage: `url(${company.heroImage || 'https://images.unsplash.com/photo-1449965408869-ebd13bc9e5c8?w=1400&h=600&fit=crop'})`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-[var(--background)]" />

        {/* Referral Banner */}
        <AnimatePresence>
          {referralAgent && (
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="relative z-20 text-center py-2 px-4"
              style={{ background: 'linear-gradient(90deg, var(--green), var(--green-dark))' }}
            >
              <p className="text-white text-sm flex items-center justify-center gap-2">
                <Gift size={16} />
                Referred by <strong>{referralAgent}</strong> &mdash; Code: <strong>{referralCode}</strong>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <nav className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3"
          >
            {company.logo ? (
              <img src={company.logo} alt={company.name} className="h-10 w-10 rounded-xl object-cover" />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-[var(--green)] flex items-center justify-center shadow-lg">
                <Car size={22} className="text-white" />
              </div>
            )}
            <span className="text-xl font-bold text-white">{company.name}</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <ThemeToggle />
            <a href="/admin" className="btn-primary text-sm !py-2 !px-4">Admin</a>
          </motion.div>
        </nav>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-32 sm:pt-20 sm:pb-40">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-xl"
          >
            Learn to Drive with{' '}
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="gradient-text"
              style={{ WebkitTextFillColor: 'unset', color: 'var(--yellow)' }}
            >
              Confidence
            </motion.span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-4 text-lg sm:text-xl text-white/80 max-w-lg"
          >
            {company.description}
          </motion.p>
          <motion.a
            href="#packages"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="btn-primary mt-8 inline-flex text-lg !py-3.5 !px-8 animate-pulse-glow"
          >
            Book Now <ChevronRight size={20} />
          </motion.a>
        </div>
      </header>

      {/* Trust badges */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-16 relative z-20">
        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4" stagger={0.1}>
          {[
            { icon: Shield, label: 'Licensed & Insured' },
            { icon: Award, label: 'Certified Instructors' },
            { icon: Users, label: '1000+ Graduates' },
            { icon: Star, label: '4.9 Average Rating' },
          ].map(({ icon: Icon, label }) => (
            <StaggerChild key={label}>
              <div className="glass-3d rounded-2xl p-5 text-center">
                <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center animate-float" style={{ background: 'var(--glow)' }}>
                  <Icon size={24} style={{ color: 'var(--green)' }} />
                </div>
                <p className="text-sm font-semibold">{label}</p>
              </div>
            </StaggerChild>
          ))}
        </StaggerContainer>
      </section>

      {/* Packages */}
      <section id="packages" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 relative">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-4xl font-bold text-center mb-2">Our Packages</h2>
          <p className="text-center text-[var(--muted)] mb-12">Choose the perfect package for your driving journey</p>
        </ScrollReveal>

        <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.12}>
          {packages.map((p) => (
            <StaggerChild key={p.id}>
              <div className="glass-3d rounded-2xl overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {p.popular && (
                    <motion.span
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      className="absolute top-3 right-3 badge-yellow flex items-center gap-1"
                    >
                      <Sparkles size={12} /> Popular
                    </motion.span>
                  )}
                  <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
                <div className="p-5 relative z-10">
                  <h3 className="text-lg font-bold">{p.name}</h3>
                  <p className="text-sm text-[var(--muted)] mt-1 line-clamp-2">{p.description}</p>

                  <div className="flex items-center gap-3 mt-3 text-sm text-[var(--muted)]">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {p.lessons} lessons</span>
                    <span className="flex items-center gap-1"><Clock size={14} /> {p.duration} min</span>
                  </div>

                  <ul className="mt-3 space-y-1.5">
                    {p.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <CheckCircle size={14} style={{ color: 'var(--green)' }} /> {f}
                      </li>
                    ))}
                  </ul>

                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-[var(--card-border)]">
                    <span className="text-2xl font-bold" style={{ color: 'var(--green)' }}>
                      R{p.price.toLocaleString()}
                    </span>
                    <button onClick={() => setSelectedPkg(p.id)} className="btn-primary text-sm !py-2">
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </StaggerChild>
          ))}
        </StaggerContainer>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 relative">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-4xl font-bold text-center mb-2">Why Choose Us</h2>
          <p className="text-center text-[var(--muted)] mb-12">We make learning to drive safe, fun and affordable</p>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-8 items-center">
          <ScrollReveal variant="fadeLeft">
            <div className="relative rounded-2xl overflow-hidden h-72 sm:h-96">
              <img
                src="https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600&h=400&fit=crop"
                alt="Modern training vehicle"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <p className="text-lg font-bold">Modern Dual-Control Vehicles</p>
                <p className="text-sm text-white/80">Safe and comfortable learning experience</p>
              </div>
            </div>
          </ScrollReveal>
          <StaggerContainer className="space-y-4" stagger={0.1}>
            {[
              { icon: Shield, title: 'Dual-Control Vehicles', desc: 'All our vehicles are fitted with dual controls for your safety during every lesson.' },
              { icon: Clock, title: 'Flexible Scheduling', desc: 'Book lessons at times that suit you — early mornings, evenings, and weekends available.' },
              { icon: Award, title: 'High Pass Rate', desc: 'Our students consistently achieve an above-average pass rate on their first attempt.' },
              { icon: Users, title: 'Patient Instructors', desc: 'Certified, friendly instructors who adapt to your pace and learning style.' },
            ].map(({ icon: Icon, title, desc }) => (
              <StaggerChild key={title}>
                <div className="glass-3d rounded-xl p-4 flex gap-4 items-start group hover:scale-[1.02] transition-transform">
                  <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center" style={{ background: 'var(--glow)' }}>
                    <Icon size={20} style={{ color: 'var(--green)' }} />
                  </div>
                  <div>
                    <h3 className="font-bold">{title}</h3>
                    <p className="text-sm text-[var(--muted)] mt-0.5">{desc}</p>
                  </div>
                </div>
              </StaggerChild>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Gallery */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 relative">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-4xl font-bold text-center mb-2">On The Road</h2>
          <p className="text-center text-[var(--muted)] mb-10">A glimpse of life at {company.name}</p>
        </ScrollReveal>
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-3" stagger={0.08}>
          {[
            { src: company.galleryImage1 || 'https://images.unsplash.com/photo-1449965408869-ebd13bc9e5c8?w=400&h=300&fit=crop', alt: 'Student driving' },
            { src: company.galleryImage2 || 'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=400&h=300&fit=crop', alt: 'Training vehicle' },
            { src: company.galleryImage3 || 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop', alt: 'Road training' },
            { src: company.galleryImage4 || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0571?w=400&h=300&fit=crop', alt: 'Driving lesson' },
          ].map(({ src, alt }) => (
            <StaggerChild key={alt}>
              <motion.div
                whileHover={{ scale: 1.05, zIndex: 10 }}
                className="relative rounded-xl overflow-hidden h-40 sm:h-52"
              >
                <img src={src} alt={alt} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
                  <p className="text-white text-sm font-medium">{alt}</p>
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerContainer>
      </section>

      {/* Instructors */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 relative">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-4xl font-bold text-center mb-2">Meet Our Instructors</h2>
          <p className="text-center text-[var(--muted)] mb-12">Expert instructors dedicated to your success</p>
        </ScrollReveal>

        <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" stagger={0.15}>
          {instructors.filter((i) => i.status === 'active').map((inst, idx) => (
            <StaggerChild key={inst.id}>
              <div className="glass-3d rounded-2xl overflow-hidden group">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={inst.photo || `https://images.unsplash.com/photo-${idx === 0 ? '1507003211169-0a1dd7228f2d' : '1573497019940-1c28c88b4f3e'}?w=400&h=300&fit=crop&crop=face`}
                    alt={inst.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <h3 className="font-bold text-lg">{inst.name}</h3>
                    <p className="text-sm text-white/80">{inst.specializations.join(' · ')}</p>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star size={16} fill="var(--yellow)" style={{ color: 'var(--yellow)' }} />
                    <span className="font-bold">{inst.rating}</span>
                    <span className="text-sm text-[var(--muted)]">({inst.totalLessons} lessons)</span>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: 'var(--glow)', color: 'var(--green)' }}>
                    Available
                  </span>
                </div>
              </div>
            </StaggerChild>
          ))}
        </StaggerContainer>
      </section>

      {/* Referral CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <ScrollReveal variant="scaleUp">
          <div className="glass-3d rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="orb orb-yellow" style={{ width: 200, height: 200, top: '-20%', right: '-5%', opacity: 0.2 }} />
            <div className="orb orb-green" style={{ width: 150, height: 150, bottom: '-15%', left: '-3%', opacity: 0.2 }} />
            <motion.div whileHover={{ rotate: 15 }} className="inline-block mb-4">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center animate-float" style={{ background: 'linear-gradient(135deg, var(--green), var(--yellow))' }}>
                <Gift size={32} className="text-white" />
              </div>
            </motion.div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Earn While You Refer</h2>
            <p className="text-[var(--muted)] max-w-md mx-auto mb-6">
              Know someone who wants to learn to drive? Share your unique referral link and earn commission on every booking!
            </p>
            <a href="/admin/agents" className="btn-primary text-lg !py-3 !px-8">
              Become a Referral Agent
            </a>
          </div>
        </ScrollReveal>
      </section>

      {/* Contact */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <ScrollReveal variant="fadeUp">
          <div className="glass-3d rounded-2xl p-6 sm:p-10">
            <h2 className="text-2xl font-bold mb-6">Get In Touch</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                {[
                  { href: `tel:${company.phone}`, icon: Phone, text: company.phone },
                  { href: `mailto:${company.email}`, icon: Mail, text: company.email },
                ].map(({ href, icon: Icon, text }, i) => (
                  <ScrollReveal key={href} variant="fadeLeft" delay={i * 0.1}>
                    <a href={href} className="flex items-center gap-3 group">
                      <div className="w-11 h-11 rounded-xl glass flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon size={18} style={{ color: 'var(--green)' }} />
                      </div>
                      <span>{text}</span>
                    </a>
                  </ScrollReveal>
                ))}
                <ScrollReveal variant="fadeLeft" delay={0.2}>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl glass flex items-center justify-center">
                      <MapPin size={18} style={{ color: 'var(--green)' }} />
                    </div>
                    <span>{company.address}</span>
                  </div>
                </ScrollReveal>
              </div>
              <ScrollReveal variant="fadeRight" className="flex items-end gap-3">
                {company.facebook && (
                  <motion.a whileHover={{ scale: 1.2, rotate: 5 }} href={company.facebook} target="_blank" rel="noreferrer" className="glass-3d w-12 h-12 rounded-xl flex items-center justify-center">
                    <Globe size={20} />
                  </motion.a>
                )}
                {company.instagram && (
                  <motion.a whileHover={{ scale: 1.2, rotate: -5 }} href={company.instagram} target="_blank" rel="noreferrer" className="glass-3d w-12 h-12 rounded-xl flex items-center justify-center">
                    <Link2 size={20} />
                  </motion.a>
                )}
                {company.twitter && (
                  <motion.a whileHover={{ scale: 1.2, rotate: 5 }} href={company.twitter} target="_blank" rel="noreferrer" className="glass-3d w-12 h-12 rounded-xl flex items-center justify-center">
                    <Hash size={20} />
                  </motion.a>
                )}
              </ScrollReveal>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--card-border)] py-8 mt-8 relative z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[var(--muted)]">
          <span>&copy; {new Date().getFullYear()} {company.name}. All rights reserved.</span>
          <span>Powered by Vibrant Innovations</span>
        </div>
      </footer>

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedPkg && pkg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => { setSelectedPkg(null); setBookingSubmitted(false); }}
          >
            <div className="absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" />
            <motion.div
              initial={{ y: 100, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 100, opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 glass-strong flex items-center justify-between p-4 border-b border-[var(--card-border)] rounded-t-3xl sm:rounded-t-2xl z-10">
                <h3 className="font-bold text-lg">Book: {pkg.name}</h3>
                <button onClick={() => { setSelectedPkg(null); setBookingSubmitted(false); }} className="w-8 h-8 rounded-full bg-[var(--muted-bg)] flex items-center justify-center hover:scale-110 transition-transform">
                  <X size={16} />
                </button>
              </div>

              {!bookingSubmitted ? (
                <form onSubmit={handleBooking} className="p-5 space-y-4">
                  <div className="flex items-center gap-4 p-3 glass-3d rounded-xl">
                    <img src={pkg.image} alt={pkg.name} className="w-16 h-16 rounded-xl object-cover" />
                    <div>
                      <p className="font-semibold">{pkg.name}</p>
                      <p className="text-sm text-[var(--muted)]">{pkg.lessons} lessons &middot; {pkg.duration} min each</p>
                      <p className="font-bold mt-1" style={{ color: 'var(--green)' }}>R{pkg.price.toLocaleString()}</p>
                    </div>
                  </div>

                  {referralCode && (
                    <div className="p-3 rounded-xl flex items-center gap-2 text-sm" style={{ background: 'var(--glow)', border: '1px solid var(--green)' }}>
                      <Gift size={16} style={{ color: 'var(--green)' }} />
                      <span>Referral code <strong>{referralCode}</strong> applied &mdash; referred by {referralAgent}</span>
                    </div>
                  )}

                  {[
                    { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Enter your full name' },
                    { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+27 82 000 0000' },
                    { label: 'Email', key: 'email', type: 'email', placeholder: 'your@email.com' },
                  ].map(({ label, key, type, placeholder }) => (
                    <motion.div key={key} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                      <label className="text-sm font-medium mb-1 block">{label}</label>
                      <input
                        type={type}
                        required
                        value={bookingForm[key as keyof typeof bookingForm]}
                        onChange={(e) => setBookingForm({ ...bookingForm, [key]: e.target.value })}
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none"
                        placeholder={placeholder}
                      />
                    </motion.div>
                  ))}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-medium mb-1 block">Preferred Date</label>
                      <input type="date" required value={bookingForm.date} onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Preferred Time</label>
                      <input type="time" required value={bookingForm.time} onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                        className="w-full glass-input rounded-xl px-4 py-3 text-sm outline-none" />
                    </div>
                  </div>

                  <button type="submit" disabled={bookingLoading} className="btn-primary w-full !py-3 text-base">
                    {bookingLoading ? 'Processing...' : <><Send size={18} /> Proceed to Payment &mdash; R{pkg.price.toLocaleString()}</>}
                  </button>

                  <p className="text-xs text-center text-[var(--muted)]">
                    Secure payment powered by Yoco. You&apos;ll be redirected to complete payment.
                  </p>
                </form>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="p-8 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', damping: 10, stiffness: 200, delay: 0.2 }}
                    className="w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4"
                    style={{ background: 'var(--glow)' }}
                  >
                    <CheckCircle size={40} style={{ color: 'var(--green)' }} />
                  </motion.div>
                  <h3 className="text-xl font-bold mb-2">Booking Received!</h3>
                  <p className="text-[var(--muted)] mb-4">
                    Thank you, {bookingForm.name}! We&apos;ll send a WhatsApp confirmation to {bookingForm.phone} shortly.
                  </p>
                  {referralCode && (
                    <p className="text-sm mb-4" style={{ color: 'var(--green)' }}>
                      Referral by {referralAgent} recorded successfully.
                    </p>
                  )}
                  <button onClick={() => { setSelectedPkg(null); setBookingSubmitted(false); setBookingForm({ name: '', phone: '', email: '', date: '', time: '' }); }} className="btn-primary mt-4">
                    Done
                  </button>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
