import { create } from 'zustand';
import type {
  CompanySettings,
  Vehicle,
  LessonPackage,
  Instructor,
  Student,
  Booking,
  Payment,
  DashboardStats,
  ReferralAgent,
  Referral,
} from '@/types';

interface AppState {
  company: CompanySettings;
  vehicles: Vehicle[];
  packages: LessonPackage[];
  instructors: Instructor[];
  students: Student[];
  bookings: Booking[];
  payments: Payment[];
  stats: DashboardStats;
  agents: ReferralAgent[];

  setCompany: (c: Partial<CompanySettings>) => void;
  addVehicle: (v: Vehicle) => void;
  updateVehicle: (id: string, v: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  addPackage: (p: LessonPackage) => void;
  updatePackage: (id: string, p: Partial<LessonPackage>) => void;
  deletePackage: (id: string) => void;
  addInstructor: (i: Instructor) => void;
  updateInstructor: (id: string, i: Partial<Instructor>) => void;
  deleteInstructor: (id: string) => void;
  addStudent: (s: Student) => void;
  updateStudent: (id: string, s: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addBooking: (b: Booking) => void;
  updateBooking: (id: string, b: Partial<Booking>) => void;
  addPayment: (p: Payment) => void;
  addAgent: (a: ReferralAgent) => void;
  updateAgent: (id: string, a: Partial<ReferralAgent>) => void;
  deleteAgent: (id: string) => void;
  addReferral: (agentId: string, r: Referral) => void;
  updateReferralStatus: (agentId: string, referralId: string, status: Referral['status']) => void;
}

const defaultCompany: CompanySettings = {
  name: 'DriveRight Academy',
  logo: '',
  address: '123 Main Road, Johannesburg, South Africa',
  phone: '+27 11 123 4567',
  email: 'info@driveright.co.za',
  website: 'www.driveright.co.za',
  description: 'Professional driving instruction for all license codes. Learn to drive with confidence.',
  primaryColor: '#4a5d23',
  socialMedia: {
    facebook: 'https://facebook.com/driveright',
    instagram: 'https://instagram.com/driveright',
  },
  yocoPublicKey: '',
  yocoSecretKey: '',
  wabaApiUrl: 'https://graph.facebook.com/v18.0',
  wabaApiToken: '',
  wabaPhoneNumberId: '',
};

const demoVehicles: Vehicle[] = [
  {
    id: 'v1', name: 'Toyota Corolla 2024', type: 'sedan', transmission: 'manual',
    image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=250&fit=crop',
    plateNumber: 'GP 123 ABC', status: 'available', nextService: '2026-09-01',
  },
  {
    id: 'v2', name: 'VW Polo 2024', type: 'hatchback', transmission: 'automatic',
    image: 'https://images.unsplash.com/photo-1606611013016-969c19ba27a5?w=400&h=250&fit=crop',
    plateNumber: 'GP 456 DEF', status: 'available',
  },
  {
    id: 'v3', name: 'Toyota Hilux 2023', type: 'truck', transmission: 'manual',
    image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=400&h=250&fit=crop',
    plateNumber: 'GP 789 GHI', status: 'in-use',
  },
];

const demoPackages: LessonPackage[] = [
  {
    id: 'pkg1', name: 'Code 08 Starter',
    description: 'Perfect for beginners. Learn the basics of driving with a light motor vehicle.',
    price: 3500, lessons: 10, duration: 60,
    image: 'https://images.unsplash.com/photo-1449965408869-ebd13bc9e5c8?w=400&h=250&fit=crop',
    vehicleType: 'sedan', transmission: 'manual',
    features: ['10 x 60min lessons', 'Learner support', 'Test preparation', 'Pick-up & drop-off'],
  },
  {
    id: 'pkg2', name: 'Code 08 Auto',
    description: 'Learn to drive automatic transmission. Ideal for city driving.',
    price: 4000, lessons: 10, duration: 60,
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=250&fit=crop',
    vehicleType: 'hatchback', transmission: 'automatic',
    features: ['10 x 60min lessons', 'Automatic vehicle', 'Test preparation', 'Pick-up & drop-off'],
    popular: true,
  },
  {
    id: 'pkg3', name: 'Code 10 Heavy',
    description: 'Get your Code 10 license for trucks and heavy vehicles.',
    price: 8500, lessons: 15, duration: 90,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=250&fit=crop',
    vehicleType: 'truck', transmission: 'manual',
    features: ['15 x 90min lessons', 'Truck training', 'Yard & road', 'Test preparation', 'Pick-up & drop-off'],
  },
  {
    id: 'pkg4', name: 'Refresher Course',
    description: 'Brush up your driving skills with a quick refresher course.',
    price: 1500, lessons: 5, duration: 60,
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0571?w=400&h=250&fit=crop',
    vehicleType: 'sedan', transmission: 'manual',
    features: ['5 x 60min lessons', 'Confidence building', 'Specific skills focus'],
  },
];

const demoInstructors: Instructor[] = [
  {
    id: 'i1', name: 'Thabo Molefe', photo: '', phone: '+27 82 111 2222',
    email: 'thabo@driveright.co.za', licenseNumber: 'DI-2024-001',
    specializations: ['Code 08', 'Code 10'], rating: 4.8, totalLessons: 342,
    availability: {
      monday: [{ start: '07:00', end: '17:00' }], tuesday: [{ start: '07:00', end: '17:00' }],
      wednesday: [{ start: '07:00', end: '17:00' }], thursday: [{ start: '07:00', end: '17:00' }],
      friday: [{ start: '07:00', end: '15:00' }],
    },
    assignedVehicles: ['v1', 'v3'], status: 'active',
  },
  {
    id: 'i2', name: 'Naledi Dlamini', photo: '', phone: '+27 83 333 4444',
    email: 'naledi@driveright.co.za', licenseNumber: 'DI-2024-002',
    specializations: ['Code 08 Auto', 'Refresher'], rating: 4.9, totalLessons: 218,
    availability: {
      monday: [{ start: '08:00', end: '16:00' }], tuesday: [{ start: '08:00', end: '16:00' }],
      wednesday: [{ start: '08:00', end: '16:00' }], thursday: [{ start: '08:00', end: '16:00' }],
      friday: [{ start: '08:00', end: '14:00' }], saturday: [{ start: '08:00', end: '12:00' }],
    },
    assignedVehicles: ['v2'], status: 'active',
  },
];

const demoStudents: Student[] = [
  {
    id: 's1', name: 'Sipho Nkosi', phone: '+27 84 555 6666', email: 'sipho@email.com',
    idNumber: '9801015012083', learnerPermitNumber: 'LP-2026-0001', learnerPermitExpiry: '2027-06-15',
    enrolledPackages: ['pkg1'], completedLessons: 6, totalLessons: 10, status: 'active',
    notes: 'Good progress, needs more parallel parking practice.', createdAt: '2026-07-01',
  },
  {
    id: 's2', name: 'Amahle Zulu', phone: '+27 71 777 8888', email: 'amahle@email.com',
    idNumber: '0003125013089', learnerPermitNumber: 'LP-2026-0042', learnerPermitExpiry: '2027-08-20',
    enrolledPackages: ['pkg2'], completedLessons: 3, totalLessons: 10, status: 'active',
    notes: 'First-time driver, progressing well.', createdAt: '2026-07-15',
  },
];

const demoBookings: Booking[] = [
  {
    id: 'b1', studentId: 's1', studentName: 'Sipho Nkosi', studentPhone: '+27 84 555 6666',
    studentEmail: 'sipho@email.com', packageId: 'pkg1', instructorId: 'i1', vehicleId: 'v1',
    date: '2026-08-08', time: '09:00', duration: 60, status: 'confirmed', paymentStatus: 'paid',
    amount: 350, createdAt: '2026-08-01',
  },
  {
    id: 'b2', studentId: 's2', studentName: 'Amahle Zulu', studentPhone: '+27 71 777 8888',
    studentEmail: 'amahle@email.com', packageId: 'pkg2', instructorId: 'i2', vehicleId: 'v2',
    date: '2026-08-08', time: '10:00', duration: 60, status: 'pending', paymentStatus: 'pending',
    amount: 400, createdAt: '2026-08-05',
  },
];

const demoPayments: Payment[] = [
  {
    id: 'p1', bookingId: 'b1', studentName: 'Sipho Nkosi', amount: 350, method: 'yoco',
    status: 'completed', reference: 'YC-2026-0001', createdAt: '2026-08-01',
  },
];

const demoAgents: ReferralAgent[] = [
  {
    id: 'ag1', name: 'Lerato Khumalo', phone: '+27 79 100 2000', email: 'lerato@email.com',
    code: 'LERATO10', commissionRate: 10, totalReferrals: 5, totalEarnings: 1750,
    pendingPayout: 400, paidOut: 1350, status: 'active', createdAt: '2026-06-01',
    referrals: [
      { id: 'r1', agentId: 'ag1', bookingId: 'b1', studentName: 'Sipho Nkosi', packageName: 'Code 08 Starter', amount: 3500, commission: 350, status: 'paid', createdAt: '2026-07-01' },
      { id: 'r2', agentId: 'ag1', bookingId: 'b2', studentName: 'Amahle Zulu', packageName: 'Code 08 Auto', amount: 4000, commission: 400, status: 'pending', createdAt: '2026-07-15' },
    ],
  },
  {
    id: 'ag2', name: 'Bongani Mthembu', phone: '+27 60 300 4000', email: 'bongani@email.com',
    code: 'BONGANI15', commissionRate: 15, totalReferrals: 3, totalEarnings: 2550,
    pendingPayout: 1275, paidOut: 1275, status: 'active', createdAt: '2026-06-15',
    referrals: [
      { id: 'r3', agentId: 'ag2', bookingId: '', studentName: 'Thandi Mabaso', packageName: 'Code 10 Heavy', amount: 8500, commission: 1275, status: 'confirmed', createdAt: '2026-07-20' },
    ],
  },
];

export const useStore = create<AppState>((set) => ({
  company: defaultCompany,
  vehicles: demoVehicles,
  packages: demoPackages,
  instructors: demoInstructors,
  students: demoStudents,
  bookings: demoBookings,
  payments: demoPayments,
  agents: demoAgents,
  stats: {
    totalStudents: 2, activeStudents: 2, totalBookings: 2, pendingBookings: 1,
    revenue: 350, monthlyRevenue: 350, completionRate: 78, averageRating: 4.85,
  },

  setCompany: (c) => set((s) => ({ company: { ...s.company, ...c } })),
  addVehicle: (v) => set((s) => ({ vehicles: [...s.vehicles, v] })),
  updateVehicle: (id, v) => set((s) => ({ vehicles: s.vehicles.map((x) => (x.id === id ? { ...x, ...v } : x)) })),
  deleteVehicle: (id) => set((s) => ({ vehicles: s.vehicles.filter((x) => x.id !== id) })),
  addPackage: (p) => set((s) => ({ packages: [...s.packages, p] })),
  updatePackage: (id, p) => set((s) => ({ packages: s.packages.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
  deletePackage: (id) => set((s) => ({ packages: s.packages.filter((x) => x.id !== id) })),
  addInstructor: (i) => set((s) => ({ instructors: [...s.instructors, i] })),
  updateInstructor: (id, i) => set((s) => ({ instructors: s.instructors.map((x) => (x.id === id ? { ...x, ...i } : x)) })),
  deleteInstructor: (id) => set((s) => ({ instructors: s.instructors.filter((x) => x.id !== id) })),
  addStudent: (s_) => set((s) => ({ students: [...s.students, s_] })),
  updateStudent: (id, s_) => set((s) => ({ students: s.students.map((x) => (x.id === id ? { ...x, ...s_ } : x)) })),
  deleteStudent: (id) => set((s) => ({ students: s.students.filter((x) => x.id !== id) })),
  addBooking: (b) => set((s) => ({
    bookings: [...s.bookings, b],
    stats: { ...s.stats, totalBookings: s.stats.totalBookings + 1, pendingBookings: s.stats.pendingBookings + 1 },
  })),
  updateBooking: (id, b) => set((s) => ({ bookings: s.bookings.map((x) => (x.id === id ? { ...x, ...b } : x)) })),
  addPayment: (p) => set((s) => ({
    payments: [...s.payments, p],
    stats: { ...s.stats, revenue: s.stats.revenue + p.amount, monthlyRevenue: s.stats.monthlyRevenue + p.amount },
  })),
  addAgent: (a) => set((s) => ({ agents: [...s.agents, a] })),
  updateAgent: (id, a) => set((s) => ({ agents: s.agents.map((x) => (x.id === id ? { ...x, ...a } : x)) })),
  deleteAgent: (id) => set((s) => ({ agents: s.agents.filter((x) => x.id !== id) })),
  addReferral: (agentId, r) => set((s) => ({
    agents: s.agents.map((a) =>
      a.id === agentId
        ? {
            ...a,
            referrals: [...a.referrals, r],
            totalReferrals: a.totalReferrals + 1,
            totalEarnings: a.totalEarnings + r.commission,
            pendingPayout: a.pendingPayout + r.commission,
          }
        : a
    ),
  })),
  updateReferralStatus: (agentId, referralId, status) => set((s) => ({
    agents: s.agents.map((a) =>
      a.id === agentId
        ? {
            ...a,
            referrals: a.referrals.map((r) => (r.id === referralId ? { ...r, status } : r)),
            pendingPayout: status === 'paid'
              ? a.pendingPayout - (a.referrals.find((r) => r.id === referralId)?.commission || 0)
              : a.pendingPayout,
            paidOut: status === 'paid'
              ? a.paidOut + (a.referrals.find((r) => r.id === referralId)?.commission || 0)
              : a.paidOut,
          }
        : a
    ),
  })),
}));
