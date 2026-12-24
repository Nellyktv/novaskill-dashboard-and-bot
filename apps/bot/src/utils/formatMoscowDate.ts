const MOSCOW_FORMAT = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  dateStyle: 'short',
  timeStyle: 'medium',
});
export const formatMoscowDate = (date: Date) => MOSCOW_FORMAT.format(date);
