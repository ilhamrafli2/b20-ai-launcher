import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const configured = Boolean(process.env.CDP_PAYMASTER_URL);
  return NextResponse.json({ configured, chain:'base-mainnet', sponsoredGasAvailable:false, message: configured ? 'Paymaster endpoint exists; sponsorship still requires validation.' : 'CDP_PAYMASTER_URL is not configured.' });
}

export async function POST(request: NextRequest) {
  const paymasterUrl = process.env.CDP_PAYMASTER_URL;
  if (!paymasterUrl) return NextResponse.json({ error:'CDP Paymaster is not configured for Base Mainnet.' }, { status:503 });
  try {
    const body = await request.json();
    const response = await fetch(paymasterUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
    const text = await response.text(); let data:unknown;
    try { data=JSON.parse(text); } catch { data={error:text||'Paymaster returned invalid response.'}; }
    return NextResponse.json(data,{status:response.status});
  } catch {
    return NextResponse.json({error:'Paymaster proxy failed.'},{status:502});
  }
}
