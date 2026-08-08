import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const agents = await prisma.referralAgent.findMany({
    orderBy: { createdAt: 'desc' },
    include: { referrals: true },
  });
  return NextResponse.json(agents);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const agent = await prisma.referralAgent.create({ data });
  return NextResponse.json(agent);
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  delete data.referrals;
  delete data.createdAt;
  delete data.updatedAt;
  const agent = await prisma.referralAgent.update({ where: { id }, data });
  return NextResponse.json(agent);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.referralAgent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
