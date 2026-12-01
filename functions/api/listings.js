import { rateLimit, readJson, route, options } from '../../server/http.js';
import { validateListing } from '../../server/validate.js';
import { sendMail, mailConfigured } from '../../server/mail.js';

export const onRequestOptions = options;

// POST /api/listings -> a new listing created in the builder is sent to the platform inbox for moderation.
// Approved listings are added to the repository (src/markets/<market>.js) and published by the next deploy.
export const onRequestPost = route(async ({ request, env }) => {
  rateLimit(request, 'listings', 5, 60 * 60 * 1000);
  const l = validateListing(await readJson(request, 120_000));
  const ref = `L-${Date.now().toString(36).toUpperCase()}`;
  const delivered = mailConfigured(env)
    ? await sendMail(env, {
        subject: `[Yavel] New listing ${ref}: ${l.name} (${l.market})`,
        text: `Review and add to src/markets/${l.market}.js if approved.\n\n${l.name} - ${l.category}\n${l.address}\n${l.phone} ${l.email}`,
        attachments: [{ filename: `${ref}.json`, content: btoa(unescape(encodeURIComponent(JSON.stringify(l, null, 2)))) }],
      })
    : false;
  return { ok: true, ref, delivered };
});
