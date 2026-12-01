const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

/** Formats an ISO date in UTC so server and browser render identical text (no hydration mismatch). */
export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime()) ? 'Unknown' : dateFormatter.format(date);
}
