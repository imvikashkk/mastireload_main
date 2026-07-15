import { NextRequest, NextResponse } from 'next/server';
import { activateSubscription } from '@/lib/activateSubscription';

// Legacy browser-redirect fallback — GoCart PayIn does not redirect the browser
export async function GET(req: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  return NextResponse.redirect(`${appUrl}/subscription`, 303);
}

// GoCart PayIn server-to-server webhook — called once the transaction completes
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { txnid, bank_ref_num, amount, status } = body;

    if (!txnid || String(status).toLowerCase() !== 'success') {
      return NextResponse.json({ received: true });
    }

    const result = await activateSubscription(
      txnid,
      bank_ref_num ?? null,
      body,
      parseFloat(amount) || 0,
      '',
      '',
      req,
    );

    return NextResponse.json({ received: true, processed: !!result });
  } catch (err) {
    console.error('payment/callback webhook error:', err);
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
