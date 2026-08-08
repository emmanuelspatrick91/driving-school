import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  const [students, instructors, bookings, payments, vehicles, agents] = await Promise.all([
    prisma.student.count(),
    prisma.instructor.count(),
    prisma.booking.findMany({ include: { package: true, student: true } }),
    prisma.payment.findMany(),
    prisma.vehicle.count(),
    prisma.referralAgent.count(),
  ]);

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((s, p) => s + p.amount, 0);
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;

  return NextResponse.json({
    totalStudents: students,
    activeInstructors: instructors,
    totalBookings: bookings.length,
    totalRevenue,
    pendingBookings,
    totalVehicles: vehicles,
    totalAgents: agents,
    recentBookings: bookings.slice(0, 5),
  });
}
