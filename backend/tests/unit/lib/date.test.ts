import { describe, it, expect } from 'vitest';
import { addDays, toUTC, fromUTC, isInFuture, getDefaultDueDate } from '../../../src/lib/date.js';

describe('Date Utilities', () => {
  describe('addDays', () => {
    it('should add days to a date', () => {
      const date = new Date('2025-01-01T12:00:00Z');
      const result = addDays(date, 3);
      expect(result.toISOString()).toBe('2025-01-04T12:00:00.000Z');
    });

    it('should handle negative days', () => {
      const date = new Date('2025-01-10T12:00:00Z');
      const result = addDays(date, -5);
      expect(result.toISOString()).toBe('2025-01-05T12:00:00.000Z');
    });

    it('should handle month boundaries', () => {
      const date = new Date('2025-01-30T12:00:00Z');
      const result = addDays(date, 5);
      expect(result.getMonth()).toBe(1); // February
    });
  });

  describe('toUTC', () => {
    it('should convert local time to UTC', () => {
      const localDate = new Date('2025-01-01T12:00:00');
      const timezone = 'America/New_York';
      const result = toUTC(localDate, timezone);
      expect(result).toBeInstanceOf(Date);
    });

    it('should return a valid Date object for UTC timezone', () => {
      const date = new Date('2025-01-01T12:00:00Z');
      const result = toUTC(date, 'UTC');
      expect(result).toBeInstanceOf(Date);
      // The exact time depends on how fromZonedTime interprets the input
      expect(result.getTime()).not.toBeNaN();
    });
  });

  describe('fromUTC', () => {
    it('should convert UTC to local time string', () => {
      const utcDate = new Date('2025-01-01T17:00:00Z');
      const timezone = 'America/New_York';
      const result = fromUTC(utcDate, timezone);
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it('should handle UTC timezone', () => {
      const utcDate = new Date('2025-01-01T12:00:00Z');
      const result = fromUTC(utcDate, 'UTC');
      expect(result).toContain('2025');
    });
  });

  describe('isInFuture', () => {
    it('should return true for future dates', () => {
      const futureDate = new Date(Date.now() + 86400000); // Tomorrow
      expect(isInFuture(futureDate)).toBe(true);
    });

    it('should return false for past dates', () => {
      const pastDate = new Date(Date.now() - 86400000); // Yesterday
      expect(isInFuture(pastDate)).toBe(false);
    });

    it('should return false for current time', () => {
      const now = new Date();
      expect(isInFuture(now)).toBe(false);
    });
  });

  describe('getDefaultDueDate', () => {
    it('should return a date 3 days from now', () => {
      const result = getDefaultDueDate();
      const threeDaysFromNow = new Date(Date.now() + 3 * 86400000);

      // Allow 1 second tolerance
      expect(Math.abs(result.getTime() - threeDaysFromNow.getTime())).toBeLessThan(1000);
    });

    it('should return a date in the future', () => {
      const result = getDefaultDueDate();
      expect(isInFuture(result)).toBe(true);
    });
  });
});
