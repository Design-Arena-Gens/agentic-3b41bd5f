import { NextRequest, NextResponse } from 'next/server';
import { getEnv } from '@/utils/env';
import { parseUserMessage, helpText } from '@/utils/parser';
import { findOrderById, findInventoryBySku } from '@/lib/googleSheets';
import { sendWhatsAppText } from '@/lib/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  try {
    const env = getEnv();
    if (mode === 'subscribe' && token === env.WHATSAPP_VERIFY_TOKEN) {
      return new NextResponse(challenge ?? '', { status: 200 });
    }
    return new NextResponse('Forbidden', { status: 403 });
  } catch (e) {
    return new NextResponse('Server error', { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const changes = payload?.entry?.[0]?.changes?.[0]?.value;
    const messages = changes?.messages;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ ok: true });
    }

    const msg = messages[0];
    const from = msg?.from as string;
    const type = msg?.type as string;
    let textBody = '';

    if (type === 'text') {
      textBody = msg.text?.body ?? '';
    } else if (type === 'interactive') {
      textBody = msg.interactive?.button_reply?.title ?? msg.interactive?.list_reply?.title ?? '';
    }

    if (!from || !textBody) {
      return NextResponse.json({ ok: true });
    }

    const intent = parseUserMessage(textBody);

    if (intent.type === 'help') {
      await sendWhatsAppText(from, helpText());
    } else if (intent.type === 'order_status') {
      const record = await findOrderById(intent.orderId);
      if (!record) {
        await sendWhatsAppText(from, `Order ${intent.orderId} not found.`);
      } else {
        const eta = record.eta ? `\nETA: ${record.eta}` : '';
        await sendWhatsAppText(from, `Order ${record.orderId}\nStatus: ${record.status}${eta}`);
      }
    } else if (intent.type === 'inventory_lookup') {
      const record = await findInventoryBySku(intent.sku);
      if (!record) {
        await sendWhatsAppText(from, `SKU ${intent.sku} not found.`);
      } else {
        const name = record.name ? ` (${record.name})` : '';
        const qty = record.available ? `\nAvailable: ${record.available}` : '';
        await sendWhatsAppText(from, `SKU ${record.sku}${name}${qty}`);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('webhook error', err);
    return NextResponse.json({ ok: true });
  }
}
