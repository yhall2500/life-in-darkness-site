// Life in Darkness — site configuration
// Deployment gates. Only a human reviewer may change these values.
// SOLICITATION_ENABLED: California charitable-solicitation gate. While false,
//   no donation checkout, payment link, or transactional giving path may render.
// ANALYTICS_ENABLED: permanent no-third-party-tracking architecture (VAWA-aligned).
//   Must remain false; the site ships no analytics, pixels, or session replay.
const LID_CONFIG = {
  SOLICITATION_ENABLED: true,
  DONATION_URL: "https://www.zeffy.com/en-US/donation-form/invest-in-people-transform-communities",
  ANALYTICS_ENABLED: false
};

if (typeof window !== 'undefined') window.LID_CONFIG = LID_CONFIG;
if (typeof module !== 'undefined' && module.exports) module.exports = LID_CONFIG;
