/**
 * Safely parses SQLite UTC timestamp strings ("YYYY-MM-DD HH:MM:SS") or ISO strings
 * and formats them in the user's local timezone.
 */
export function formatTimestamp(value) {
  if (!value) return '';
  const normalized = value.includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }
  return parsed.toLocaleString();
}
