import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  const packages = await prisma.lessonPackage.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(packages.map(p => ({ ...p, features: JSON.parse(p.features) })));
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  data.features = JSON.stringify(data.features || []);
  const pkg = await prisma.lessonPackage.create({ data });
  return NextResponse.json({ ...pkg, features: JSON.parse(pkg.features) });
}

export async function PUT(req: NextRequest) {
  const { id, ...data } = await req.json();
  if (data.features) data.features = JSON.stringify(data.features);
  const pkg = await prisma.lessonPackage.update({ where: { id }, data });
  return NextResponse.json({ ...pkg, features: JSON.parse(pkg.features) });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.lessonPackage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
