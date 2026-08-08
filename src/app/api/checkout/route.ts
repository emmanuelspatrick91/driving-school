import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { amount, currency = 'ZAR', metadata } = body;

  const secretKey = process.env.YOCO_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: 'Yoco secret key not configured' },
      { status: 500 }
    );
  }

  const response = await fetch('https://payments.yoco.com/api/checkouts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secretKey}`,
    },
    body: JSON.stringify({
      amount: amount * 100,
      currency,
      metadata,
      cancelUrl: `${req.nextUrl.origin}/?cancelled=true`,
      successUrl: `${req.nextUrl.origin}/?success=true`,
      failureUrl: `${req.nextUrl.origin}/?failed=true`,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json({ error: data }, { status: response.status });
  }

  return NextResponse.json({ checkoutUrl: data.redirectUrl, id: data.id });
}
