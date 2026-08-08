import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { to, message } = body;

  const apiUrl = process.env.WABA_API_URL || 'https://graph.facebook.com/v18.0';
  const token = process.env.WABA_API_TOKEN;
  const phoneNumberId = process.env.WABA_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    return NextResponse.json(
      { error: 'WABA credentials not configured', simulated: true },
      { status: 200 }
    );
  }

  const response = await fetch(
    `${apiUrl}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to.replace(/[^0-9]/g, ''),
        type: 'text',
        text: { body: message },
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json({ error: data }, { status: response.status });
  }

  return NextResponse.json({ success: true, messageId: data.messages?.[0]?.id });
}
