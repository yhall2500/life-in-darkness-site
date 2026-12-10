const confirmations = new Map([
  ['newsletter', ['Welcome to the Life in Darkness Community', 'Thank you for signing up for Life in Darkness updates. We’re glad you’re here.']],
  ['contact', ['We received your message', 'Thank you for contacting Life in Darkness. Your message has been received.']],
  ['find-your-path', ['We received your request', 'Thank you for reaching out to Life in Darkness. Your request has been received.']],
  ['volunteer', ['We received your volunteer inquiry', 'Thank you for your interest in volunteering with Life in Darkness. We received your inquiry.']],
  ['partnership', ['We received your partnership inquiry', 'Thank you for your interest in partnering with Life in Darkness. We received your inquiry.']],
  ['partner', ['We received your partnership inquiry', 'Thank you for your interest in partnering with Life in Darkness. We received your inquiry.']],
  ['participant-inquiry', ['We received your inquiry', 'Thank you for reaching out to Life in Darkness. We received your inquiry.']],
  ['youth-preregistration', ['We received your preregistration', 'Thank you for submitting your preregistration to Life in Darkness.']],
  ['agency-inquiry', ['We received your agency inquiry', 'Thank you for reaching out to Life in Darkness. We received your agency inquiry.']],
  ['faith-community', ['We received your faith community inquiry', 'Thank you for reaching out to Life in Darkness. We received your inquiry.']],
]);


const newsletterCopy = {
  heading: 'Together, we can bring light into darkness.',
  intro: 'We’re so grateful you’re here. At Life in Darkness, we believe that everyone deserves the opportunity to build a stronger future, regardless of their circumstances.',
  detail: 'By joining our community, you are becoming part of a shared commitment to strengthening individuals, supporting families and building more resilient communities. Through our updates, you’ll discover meaningful stories, educational resources, upcoming initiatives and opportunities to make a difference in the lives of others.',
  closing: 'Thank you for being part of this mission. Together, we can create lasting change, one life at a time.',
  button: 'Explore Our Mission',
  url: 'https://lifeindarkness.org/'
};
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function buildConfirmation(form, subject, message) {
  const isNewsletter = form === 'newsletter';
  const copy = isNewsletter ? newsletterCopy : {
    heading: 'Thank you for reaching out.',
    intro: message,
    detail: 'Our team appreciates the opportunity to connect with you. We aim to respond within two business days.',
    closing: 'Submitting an inquiry does not confirm enrollment or eligibility. Please do not send confidential or sensitive information by email.',
    button: 'Visit Life in Darkness',
    url: 'https://lifeindarkness.org/'
  };
  const extra = isNewsletter ? 'If you no longer wish to receive updates, email contact@lifeindarkness.org.' : 'This inbox is not monitored for emergencies. In immediate danger, call 911.';
  const text = [copy.heading, copy.intro, copy.detail, copy.closing, 'With gratitude,\nThe Life in Darkness Team', copy.url, extra, 'Life in Darkness Inc. | 501(c)(3) nonprofit | EIN 33-1336378', '8605 Santa Monica Blvd #210581, West Hollywood, CA 90069'].join('\n\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)}</title></head><body style="margin:0;padding:0;background:#f3f1eb;color:#2a2e28;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f1eb"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#faf8f4;border:1px solid #dce8db"><tr><td align="center" bgcolor="#1a2e1a" style="padding:28px 24px;color:#faf8f4"><img src="https://lifeindarkness.org/assets/images/logo.png" alt="" width="21" height="60" style="display:block;width:21px;height:60px;margin:0 auto 12px;border:0"><div style="font-size:19px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Life in Darkness</div><div style="margin-top:10px;color:#e8d5a0;font-size:11px;letter-spacing:2px;text-transform:uppercase">Born from darkness. Built for light.</div></td></tr><tr><td height="4" bgcolor="#c8a45e" style="font-size:0;line-height:0">&nbsp;</td></tr><tr><td style="padding:34px 26px"><p style="margin:0 0 14px;color:#3a5438;font-size:12px;letter-spacing:2px;font-weight:bold;text-transform:uppercase">${isNewsletter?'Welcome to our community':'Message received'}</p><h1 style="margin:0 0 22px;color:#1a2e1a;font-family:Georgia,serif;font-size:32px;line-height:1.15;font-weight:normal">${escapeHtml(copy.heading)}</h1><p style="font-size:16px;line-height:1.65;margin:0 0 18px">${escapeHtml(copy.intro)}</p><p style="font-size:16px;line-height:1.65;margin:0 0 18px">${escapeHtml(copy.detail)}</p><p style="font-size:16px;line-height:1.65;margin:0 0 24px">${escapeHtml(copy.closing)}</p><table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#3a5438" style="border:1px solid #3a5438"><a href="${copy.url}" style="display:inline-block;padding:15px 22px;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">${escapeHtml(copy.button)} &rarr;</a></td></tr></table><p style="margin:28px 0 0;font-size:15px;line-height:1.6">With gratitude,<br><strong>The Life in Darkness Team</strong></p></td></tr><tr><td bgcolor="#eae7df" style="padding:22px 26px;color:#3a5438;font-size:13px;line-height:1.6"><strong>Life in Darkness Inc.</strong><br>501(c)(3) nonprofit &middot; EIN 33-1336378<br>8605 Santa Monica Blvd #210581<br>West Hollywood, CA 90069<br><a href="mailto:contact@lifeindarkness.org" style="color:#3a5438">contact@lifeindarkness.org</a><br><a href="https://lifeindarkness.org/privacy.html" style="color:#3a5438">Privacy Policy</a><p style="margin:12px 0 0">${escapeHtml(extra)}</p></td></tr></table></td></tr></table></body></html>`;
  return {html, text};
}

async function addNewsletterContact(email, submissionId) {
  const apiKey = process.env.RESEND_AUDIENCE_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_AUDIENCE_API_KEY is required for newsletter audience sync');
  }

  const headers = { Authorization: `Bearer ${apiKey}` };
  const existing = await fetch(`https://api.resend.com/contacts/${encodeURIComponent(email)}`, {
    headers,
    signal: AbortSignal.timeout(4000),
  });
  // Preserve existing subscription preferences, including opt-outs.
  if (existing.ok) return;
  if (existing.status !== 404) {
    throw new Error(`Resend contact lookup failed (HTTP ${existing.status})`);
  }

  const created = await fetch('https://api.resend.com/contacts', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
      'Idempotency-Key': `lid-newsletter/${submissionId}`,
    },
    signal: AbortSignal.timeout(4000),
    body: JSON.stringify({ email }),
  });
  if (created.ok || created.status === 409) return;
  throw new Error(`Resend contact creation failed (HTTP ${created.status})`);
}

// Netlify invokes this reserved function for authenticated, verified Forms events.
exports.handler = async (event) => {
  const { payload } = JSON.parse(event.body);
  const confirmation = confirmations.get(payload?.form_name);
  if (!confirmation || !payload.id || payload.data?.['bot-field']) {
    return { statusCode: 204, body: '' };
  }

  // Validate affirmative consent before sending any confirmation or internal alert.
  const consentField = payload.form_name === 'newsletter' ? 'privacy-consent' : 'consent';
  const consent = payload.data?.[consentField];
  if (consent !== true && !['on', 'true', 'yes', '1'].includes(String(consent).trim().toLowerCase())) {
    return { statusCode: 204, body: '' };
  }

  const email = typeof payload.data?.email === 'string' ? payload.data.email.trim() : '';
  if (!email || email.length > 254 || !/^[^\s@,<>;]+@[^\s@,<>;]+\.[^\s@,<>;]+$/.test(email)) {
    return { statusCode: 204, body: '' };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is required for LID form confirmations');
  }

  const [subject, message] = confirmation;
  const rendered = buildConfirmation(payload.form_name, subject, message);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `lid-form/${payload.id}`,
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: 'Life in Darkness <hello@updates.lifeindarkness.org>',
      to: [email],
      reply_to: 'contact@lifeindarkness.org',
      subject,
      text: rendered.text,
      html: rendered.html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the LID form confirmation (HTTP ${response.status})`);
  }
  // Notify the organization without putting participant or donor details in email.
  const notification = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `lid-internal/${payload.id}`,
    },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from: 'Life in Darkness <hello@updates.lifeindarkness.org>',
      to: ['contact@lifeindarkness.org'],
      subject: 'Life in Darkness | New ' + (payload.form_name === 'newsletter' ? 'newsletter subscription' : payload.form_name.replace(/-/g, ' ') + ' submission'),
      text: 'A new website submission with affirmative consent has been recorded. Sign in to the restricted Netlify Forms dashboard to review it. No submitted personal details are included in this notification.\n\nhttps://app.netlify.com/projects/lid-site/forms',
    }),
  });
  if (!notification.ok) throw new Error('Resend rejected the LID internal notification (HTTP ' + notification.status + ')');
  if (payload.form_name === 'newsletter') {
    await addNewsletterContact(email.toLowerCase(), payload.id);
  }
  return { statusCode: 204, body: '' };
};
