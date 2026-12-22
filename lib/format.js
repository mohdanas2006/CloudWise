import { RATE_CARD } from '../config/rateCard.js';

export function formatCurrency(amount, symbol = RATE_CARD.currencySymbol, currency = RATE_CARD.currency) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${symbol}0`;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return `${symbol}${num.toLocaleString(locale, {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(value, maxDecimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';

  // Keep Intl options in a safe range even if a caller passes an invalid value.
  const requestedDecimals = Number(maxDecimals);
  const decimals = Number.isFinite(requestedDecimals)
    ? Math.min(6, Math.max(0, Math.trunc(requestedDecimals)))
    : 1;

  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
