export interface CompanySettings {
  name: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  description: string;
  primaryColor: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    tiktok?: string;
  };
  yocoPublicKey: string;
  yocoSecretKey: string;
  wabaApiUrl: string;
  wabaApiToken: string;
  wabaPhoneNumberId: string;
}

export interface Vehicle {
  id: string;
  name: string;
  type: 'sedan' | 'hatchback' | 'suv' | 'truck' | 'motorcycle';
  transmission: 'manual' | 'automatic';
  image: string;
  plateNumber: string;
  status: 'available' | 'in-use' | 'maintenance';
  nextService?: string;
}

export interface LessonPackage {
  id: string;
  name: string;
  description: string;
  price: number;
  lessons: number;
  duration: number; // minutes per lesson
  image: string;
  vehicleType: Vehicle['type'];
  transmission: Vehicle['transmission'];
  features: string[];
  popular?: boolean;
}

export interface Instructor {
  id: string;
  name: string;
  photo: string;
  phone: string;
  email: string;
  licenseNumber: string;
  specializations: string[];
  rating: number;
  totalLessons: number;
  availability: WeeklySchedule;
  assignedVehicles: string[];
  status: 'active' | 'on-leave' | 'inactive';
}

export interface WeeklySchedule {
  [day: string]: { start: string; end: string }[];
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  email: string;
  idNumber: string;
  learnerPermitNumber?: string;
  learnerPermitExpiry?: string;
  medicalCertExpiry?: string;
  photo?: string;
  enrolledPackages: string[];
  completedLessons: number;
  totalLessons: number;
  status: 'active' | 'completed' | 'suspended';
  notes: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  studentId?: string;
  studentName: string;
  studentPhone: string;
  studentEmail: string;
  packageId: string;
  instructorId?: string;
  vehicleId?: string;
  date: string;
  time: string;
  duration: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  paymentId?: string;
  amount: number;
  notes?: string;
  createdAt: string;
}

export interface Lesson {
  id: string;
  bookingId: string;
  studentId: string;
  instructorId: string;
  vehicleId: string;
  date: string;
  startTime: string;
  endTime: string;
  skillsCovered: string[];
  progress: 'needs-practice' | 'improving' | 'competent' | 'excellent';
  notes: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
}

export interface Payment {
  id: string;
  bookingId: string;
  studentName: string;
  amount: number;
  method: 'yoco' | 'cash' | 'eft';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  reference: string;
  createdAt: string;
}

export interface WABAMessage {
  id: string;
  to: string;
  type: 'booking_confirmation' | 'reminder' | 'cancellation' | 'custom';
  content: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  sentAt: string;
}

export interface ReferralAgent {
  id: string;
  name: string;
  phone: string;
  email: string;
  code: string;
  commissionRate: number;
  totalReferrals: number;
  totalEarnings: number;
  pendingPayout: number;
  paidOut: number;
  status: 'active' | 'suspended' | 'inactive';
  createdAt: string;
  referrals: Referral[];
}

export interface Referral {
  id: string;
  agentId: string;
  bookingId: string;
  studentName: string;
  packageName: string;
  amount: number;
  commission: number;
  status: 'pending' | 'confirmed' | 'paid';
  createdAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  totalBookings: number;
  pendingBookings: number;
  revenue: number;
  monthlyRevenue: number;
  completionRate: number;
  averageRating: number;
}
