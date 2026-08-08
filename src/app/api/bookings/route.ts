import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    include: { student: true, package: true, instructor: true, vehicle: true },
  });
  return NextResponse.json(bookings);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const booking = await prisma.booking.create({
    data,
    include: { package: true },
  });

  if (data.referralCode) {
    const agent = await prisma.referralAgent.findUnique({ where: { code: data.referralCode } });
    if (agent) {
      const commission = booking.amount * (agent.commissionRate / 100);
      await prisma.referral.create({
        data: {
          agentId: agent.id,
          bookingId: booking.id,
          studentName: booking.studentName,
          packageName: booking.package.name,
          amount: booking.amount,
          commission,
        },
      });
      await prisma.referralAgent.update({
        where: { id: agent.id },
        data: {
          totalReferrals: { increment: 1 },
          totalEarnings: { increment: commission },
          pendingPayout: { increment: commission },
        },
      });
    }
  }

  return NextResponse.json(booking);
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  delete data.student;
  delete data.package;
  delete data.instructor;
  delete data.vehicle;
  delete data.payments;
  delete data.referral;
  delete data.createdAt;
  delete data.updatedAt;
  const booking = await prisma.booking.update({ where: { id }, data });
  return NextResponse.json(booking);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.booking.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
