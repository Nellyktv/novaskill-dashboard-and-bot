const LOCALE = 'ru-RU';
export const MINUTES_PER_HOUR = 60;
const number = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const hours = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const formatNumber = (value: number) => number.format(value);
export const formatHours = (value: number) => hours.format(value);
export const formatPercent = (value: number) => formatNumber(value) + '\u00a0%';
export const formatTime = (hour: number) => {
  const totalMinutes = Math.round(hour * MINUTES_PER_HOUR);
  const wholeHours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return [wholeHours, minutes].map((part) => String(part).padStart(2, '0')).join(':');
};
