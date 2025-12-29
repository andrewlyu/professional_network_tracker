import { addDays as dateFnsAddDays } from 'date-fns';
import { formatInTimeZone, toZonedTime, fromZonedTime } from 'date-fns-tz';

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  return dateFnsAddDays(date, days);
}

/**
 * Convert a local time to UTC
 * @param localDate - Date in local timezone
 * @param timezone - IANA timezone (e.g., 'America/New_York')
 * @returns Date in UTC
 */
export function toUTC(localDate: Date, timezone: string): Date {
  return fromZonedTime(localDate, timezone);
}

/**
 * Convert UTC to local time string
 * @param utcDate - Date in UTC
 * @param timezone - IANA timezone (e.g., 'America/New_York')
 * @returns Formatted date string in local timezone
 */
export function fromUTC(utcDate: Date, timezone: string): string {
  return formatInTimeZone(utcDate, timezone, "yyyy-MM-dd'T'HH:mm:ssXXX");
}

/**
 * Get a Date object in the specified timezone
 * @param utcDate - Date in UTC
 * @param timezone - IANA timezone
 * @returns Zoned time Date object
 */
export function getZonedTime(utcDate: Date, timezone: string): Date {
  return toZonedTime(utcDate, timezone);
}

/**
 * Check if a date is in the future
 * @param date - Date to check
 * @returns true if date is in the future
 */
export function isInFuture(date: Date): boolean {
  return date.getTime() > Date.now();
}

/**
 * Get the default due date (3 days from now)
 * @returns Date 3 days from now
 */
export function getDefaultDueDate(): Date {
  return addDays(new Date(), 3);
}

/**
 * Check if a date is overdue (in the past)
 * @param date - Date to check
 * @returns true if date is in the past
 */
export function isOverdue(date: Date): boolean {
  return date.getTime() < Date.now();
}

/**
 * Format a date for display
 * @param date - Date to format
 * @param timezone - IANA timezone
 * @returns Formatted date string
 */
export function formatForDisplay(date: Date, timezone: string): string {
  return formatInTimeZone(date, timezone, 'MMM d, yyyy h:mm a');
}
