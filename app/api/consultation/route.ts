import { TOPICS } from '@/lib/content';

/**
 * Receives a consultation request. It checks the request and stops there:
 * the routing by topic, email and WhatsApp alerts are set up with 5V's IT team before launch.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = (key: string) => (typeof body?.[key] === 'string' ? body[key].trim().slice(0, 200) : '');
  const valid = text('name') && /^\S+@\S+\.\S+$/.test(text('email')) && text('phone') && (TOPICS as readonly string[]).includes(text('topic'));
  if (!valid) return Response.json({ ok: false }, { status: 400 });
  console.info('Consultation request (not yet routed):', text('topic'));
  return Response.json({ ok: true });
}
