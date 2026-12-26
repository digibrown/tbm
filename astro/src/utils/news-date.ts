// Historic entries may have a confirmed year without an exact day.
export function formatNewsDate(date: string, month: 'short' | 'long' = 'short') {
  if (/^\d{4}$/.test(date)) return date;
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-AU', {
    day: 'numeric', month, year: 'numeric', timeZone: 'UTC',
  });
}
