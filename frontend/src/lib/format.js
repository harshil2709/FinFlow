export const formatMoney = (symbol, value, options) =>
  `${Number(value) < 0 ? '-' : ''}${symbol}${Math.abs(Number(value) || 0).toLocaleString(undefined, options)}`;

export const formatDate = (value, options = { year: 'numeric', month: 'short', day: 'numeric' }) =>
  new Date(value).toLocaleDateString(undefined, options);

export const daysUntil = (value) => Math.ceil((new Date(value) - new Date()) / (1000 * 60 * 60 * 24));
