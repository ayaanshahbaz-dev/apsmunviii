/**
 * Returns the current date in Asia/Karachi (PKT, UTC+5) formatted as YYYY-MM-DD.
 */
export function getPktToday(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Formats an ISO timestamp in Asia/Karachi (PKT) as HH:MM (24-hour).
 */
export function formatPktTime(isoTimestamp: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoTimestamp));
  } catch {
    return '--:--';
  }
}

/**
 * Formats an ISO timestamp in Asia/Karachi (PKT) as "YYYY-MM-DD HH:MM PKT".
 */
export function formatPktDateTime(isoTimestamp: string): string {
  try {
    const d = new Date(isoTimestamp);
    const datePart = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
    const timePart = formatPktTime(isoTimestamp);
    return `${datePart} ${timePart} PKT`;
  } catch {
    return isoTimestamp;
  }
}

