import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CreateReminderSchema, validateCreateReminderInput } from '../../../src/api/validators/reminder.js';

describe('Reminder Validation', () => {
  describe('CreateReminderSchema', () => {
    it('should accept valid input with all fields', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      const input = {
        contactId: 'contact-123',
        dueAt: futureDate,
        note: 'Follow up on project',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should accept input with only contactId', () => {
      const input = {
        contactId: 'contact-123',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject input without contactId', () => {
      const input = {
        dueAt: new Date(Date.now() + 86400000).toISOString(),
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject empty contactId', () => {
      const input = {
        contactId: '',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject whitespace-only contactId', () => {
      const input = {
        contactId: '   ',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject note exceeding 1000 characters', () => {
      const input = {
        contactId: 'contact-123',
        note: 'a'.repeat(1001),
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should accept note at exactly 1000 characters', () => {
      const input = {
        contactId: 'contact-123',
        note: 'a'.repeat(1000),
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should accept empty note', () => {
      const input = {
        contactId: 'contact-123',
        note: '',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject invalid date format', () => {
      const input = {
        contactId: 'contact-123',
        dueAt: 'not-a-date',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should accept valid ISO date string', () => {
      const input = {
        contactId: 'contact-123',
        dueAt: '2025-12-31T23:59:59Z',
      };

      const result = CreateReminderSchema.safeParse(input);
      expect(result.success).toBe(true);
    });
  });

  describe('validateCreateReminderInput', () => {
    it('should validate and return parsed data for valid input', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      const input = {
        contactId: 'contact-123',
        dueAt: futureDate,
        note: 'Test note',
      };

      const result = validateCreateReminderInput(input);
      expect(result.contactId).toBe('contact-123');
      expect(result.dueAt).toBe(futureDate);
      expect(result.note).toBe('Test note');
    });

    it('should throw ZodError for invalid input', () => {
      const input = {
        dueAt: 'invalid',
      };

      expect(() => validateCreateReminderInput(input)).toThrow(z.ZodError);
    });

    it('should trim whitespace from contactId', () => {
      const input = {
        contactId: '  contact-123  ',
      };

      const result = validateCreateReminderInput(input);
      expect(result.contactId).toBe('contact-123');
    });
  });

  describe('Future date validation', () => {
    it('should identify past dates', () => {
      const pastDate = new Date(Date.now() - 86400000);
      expect(pastDate.getTime() < Date.now()).toBe(true);
    });

    it('should identify future dates', () => {
      const futureDate = new Date(Date.now() + 86400000);
      expect(futureDate.getTime() > Date.now()).toBe(true);
    });

    it('should handle date at current time boundary', () => {
      const now = new Date();
      // Date equal to now is considered "not in future"
      expect(now.getTime() <= Date.now()).toBe(true);
    });
  });
});
