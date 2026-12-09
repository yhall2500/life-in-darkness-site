const config = require('../../assets/js/site-config.js');

exports.handler = async (event) => {
  // Only the live custom domain may redirect to the payment provider.
  let host = '';
  try { host = new URL(event.rawUrl || event.rawURL || '').hostname.toLowerCase(); }
  catch (_) { host = String(event.headers?.host || '').toLowerCase().split(':')[0]; }
  const production = host === 'lifeindarkness.org' || host === 'www.lifeindarkness.org';
  const authorized = production && config.SOLICITATION_ENABLED === true &&
    typeof config.DONATION_URL === 'string' &&
    /^https:\/\/www\.zeffy\.com\/en-US\/donation-form\/[a-z0-9-]+$/.test(config.DONATION_URL);
  return {
    statusCode: 302,
    headers: { Location: authorized ? config.DONATION_URL : '/give.html', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
    body: ''
  };
};
