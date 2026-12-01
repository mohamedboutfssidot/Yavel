// Outgoing e-mail through Resend (https://resend.com). Configure RESEND_API_KEY, MAIL_FROM and NOTIFY_TO.
// Recipients are never taken from the request: this endpoint cannot be used as an open relay.
export const mailConfigured = env => Boolean(env && env.RESEND_API_KEY && env.MAIL_FROM && env.NOTIFY_TO);

export async function sendMail(env, { subject, text, attachments = [] }) {
  if (!mailConfigured(env)) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [env.NOTIFY_TO], subject, text, attachments }),
  });
  return res.ok;
}
