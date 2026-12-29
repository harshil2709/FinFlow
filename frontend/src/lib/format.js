export const formatMoney = (symbol, value, options) =>
  `${Number(value) < 0 ? '-' : ''}${symbol}${Math.abs(Number(value) || 0).toLocaleString(undefined, options)}`;

// The user's calendar date as YYYY-MM-DD (toISOString alone would give the UTC date)
export const toISODate = (date = new Date()) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// Stored dates are calendar days at UTC midnight, so they are shown in UTC
export const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) =>
  new Date(value).toLocaleDateString(undefined, { timeZone: 'UTC', ...options });

// Whole calendar days from today: 0 is today, negative is in the past
export const daysUntil = (value) =>
  Math.round((Date.parse(new Date(value).toISOString().slice(0, 10)) - Date.parse(toISODate())) / 86400000);
