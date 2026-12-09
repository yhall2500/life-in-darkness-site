const confirmations = new Map([
  ['newsletter', ['Welcome to Life in Darkness', 'Thank you for signing up for Life in Darkness updates. We’re glad you’re here.']],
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

// Netlify invokes this reserved function for authenticated, verified Forms events.
exports.handler = async (event) => {
  const { payload } = JSON.parse(event.body);
  const confirmation = confirmations.get(payload?.form_name);
  if (!confirmation || !payload.id || payload.data?.['bot-field']) {
    return { statusCode: 204, body: '' };
  }

  const email = payload.data?.email?.trim();
  if (!email || email.length > 254 || !/^[^\s@,<>;]+@[^\s@,<>;]+\.[^\s@,<>;]+$/.test(email)) {
    return { statusCode: 204, body: '' };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is required for LID form confirmations');
  }

  const [subject, message] = confirmation;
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
      text: `${message}\n\nThe Life in Darkness Team\nhttps://lifeindarkness.org`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the LID form confirmation (HTTP ${response.status})`);
  }
  return { statusCode: 204, body: '' };
};
