import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const students = await prisma.student.findMany({ orderBy: { createdAt: 'desc' }, include: { bookings: true } });
  return NextResponse.json(students);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const student = await prisma.student.create({ data });
  return NextResponse.json(student);
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  delete data.bookings;
  delete data.createdAt;
  delete data.updatedAt;
  const student = await prisma.student.update({ where: { id }, data });
  return NextResponse.json(student);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.student.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
