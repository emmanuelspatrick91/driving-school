import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: 'desc' },
    include: { booking: true },
  });
  return NextResponse.json(payments);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const payment = await prisma.payment.create({ data });

  if (data.status === 'completed') {
    await prisma.booking.update({
      where: { id: data.bookingId },
      data: { paymentStatus: 'paid', paymentId: payment.id },
    });
  }

  return NextResponse.json(payment);
}
