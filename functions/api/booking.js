import { rateLimit, readJson, route, options } from '../../server/http.js';
import { validateBooking } from '../../server/validate.js';
import { sendMail, mailConfigured } from '../../server/mail.js';

export const onRequestOptions = options;

// POST /api/booking  -> forwards a confirmed booking/order/payment to the platform inbox (NOTIFY_TO).
// Nothing is stored: the user keeps their tickets in the browser and the business receives the e-mail.
export const onRequestPost = route(async ({ request, env }) => {
  rateLimit(request, 'booking', 30, 10 * 60 * 1000);
  const b = validateBooking(await readJson(request, 40_000));
  const lines = [
    `Reference: ${b.ref}`,
    `Type: ${b.kind} (${b.market})`,
    `Service: ${b.service.name} (#${b.service.id})`,
    `When / option: ${b.when || '-'}`,
    b.guests ? `Guests: ${b.guests}` : null,
    b.address ? `Address: ${b.address}` : null,
    `Items: ${b.items.map(i => `${i.name} x${i.qty}`).join(', ') || '-'}`,
    `Total: ${b.total}${b.due ? ` (left to pay: ${b.due})` : ''}`,
    `Customer: ${b.contact.name}, ${b.contact.phone}`,
    b.notes ? `Notes: ${b.notes}` : null,
  ].filter(Boolean);
  const delivered = mailConfigured(env)
    ? await sendMail(env, { subject: `[Yavel] ${b.kind} ${b.ref} - ${b.service.name}`, text: lines.join('\n') })
    : false;
  return { ok: true, ref: b.ref, delivered };
});
