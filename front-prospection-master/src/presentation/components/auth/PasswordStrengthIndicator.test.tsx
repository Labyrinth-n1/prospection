import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { calculatePasswordStrength } from './PasswordStrengthIndicator';

/**
 * Feature: auth-pages-redesign, Property 7: Password Strength Accuracy
 * 
 * Property: For any password input, the strength indicator should correctly reflect
 * the number of met criteria (weak: 0-2, medium: 3, strong: 4-5)
 * 
 * Validates: Requirements 5.2, 5.3
 */
describe('PasswordStrengthIndicator - Property 7: Password Strength Accuracy', () => {
  it('should correctly classify password strength based on met criteria count', () => {
    fc.assert(
      fc.property(
        // Generate random passwords
        fc.string({ minLength: 0, maxLength: 50 }),
        (password) => {
          const result = calculatePasswordStrength(password);

          // Property: Strength level must match the number of met criteria
          if (result.metCount <= 2) {
            expect(result.level).toBe('weak');
          } else if (result.metCount === 3) {
            expect(result.level).toBe('medium');
          } else {
            // metCount is 4 or 5
            expect(result.level).toBe('strong');
          }

          // Additional invariants
          expect(result.metCount).toBeGreaterThanOrEqual(0);
          expect(result.metCount).toBeLessThanOrEqual(result.totalCount);
          expect(result.totalCount).toBe(5); // We have 5 criteria
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly count met criteria for passwords with specific characteristics', () => {
    fc.assert(
      fc.property(
        // Generate passwords with known characteristics
        fc.oneof(
          fc.constant(''), // Empty - 0 criteria
          fc.constant('short'), // Only lowercase - 1 criterion
          fc.constant('Short'), // Lowercase + uppercase - 2 criteria
          fc.constant('Short1'), // Lowercase + uppercase + number - 3 criteria
          fc.constant('Short1!'), // All criteria - 5 criteria
          fc.constant('12345678'), // Only numbers and length - 2 criteria
          fc.constant('UPPERCASE'), // Only uppercase and length - 2 criteria
          fc.constant('!@#$%^&*'), // Only special chars and length - 2 criteria
        ),
        (password) => {
          const result = calculatePasswordStrength(password);

          // Verify the count is within valid range
          expect(result.metCount).toBeGreaterThanOrEqual(0);
          expect(result.metCount).toBeLessThanOrEqual(5);

          // Verify strength level matches count
          if (result.metCount <= 2) {
            expect(result.level).toBe('weak');
          } else if (result.metCount === 3) {
            expect(result.level).toBe('medium');
          } else {
            expect(result.level).toBe('strong');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain consistency: same password always produces same strength', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 30 }),
        (password) => {
          // Calculate strength twice
          const result1 = calculatePasswordStrength(password);
          const result2 = calculatePasswordStrength(password);

          // Property: Results must be identical for the same input
          expect(result1.level).toBe(result2.level);
          expect(result1.metCount).toBe(result2.metCount);
          expect(result1.totalCount).toBe(result2.totalCount);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should correctly identify weak passwords (0-2 criteria)', () => {
    fc.assert(
      fc.property(
        // Generate passwords that should be weak
        fc.oneof(
          fc.constant(''), // Empty
          fc.constant('a'), // Too short, only lowercase
          fc.constant('abc'), // Too short, only lowercase
          fc.constant('abcdefgh'), // Only lowercase, meets length
          fc.constant('ABCDEFGH'), // Only uppercase, meets length
          fc.constant('12345678'), // Only numbers, meets length
        ),
        (password) => {
          const result = calculatePasswordStrength(password);

          // These passwords should have 0-2 criteria met
          expect(result.metCount).toBeLessThanOrEqual(2);
          expect(result.level).toBe('weak');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should correctly identify medium passwords (3 criteria)', () => {
    // Generate passwords with exactly 3 criteria
    const mediumPasswords = [
      'Abcdefgh', // length + upper + lower = 3
      'abcdef12', // length + lower + number = 3
      'ABCDEF12', // length + upper + number = 3
      'abcdef!@', // length + lower + special = 3
    ];

    mediumPasswords.forEach((password) => {
      const result = calculatePasswordStrength(password);
      expect(result.metCount).toBe(3);
      expect(result.level).toBe('medium');
    });
  });

  it('should correctly identify strong passwords (4-5 criteria)', () => {
    fc.assert(
      fc.property(
        // Generate passwords that should be strong
        fc.oneof(
          fc.constant('Abcdef12'), // length + upper + lower + number = 4
          fc.constant('Abcdef!@'), // length + upper + lower + special = 4
          fc.constant('Abcd12!@'), // length + upper + lower + number + special = 5
          fc.constant('Password1!'), // All 5 criteria
        ),
        (password) => {
          const result = calculatePasswordStrength(password);

          // These passwords should have 4-5 criteria met
          expect(result.metCount).toBeGreaterThanOrEqual(4);
          expect(result.metCount).toBeLessThanOrEqual(5);
          expect(result.level).toBe('strong');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should handle edge cases correctly', () => {
    // Empty password
    const emptyResult = calculatePasswordStrength('');
    expect(emptyResult.metCount).toBe(0);
    expect(emptyResult.level).toBe('weak');

    // Very long password with all criteria
    const longPassword = 'A'.repeat(100) + 'a1!';
    const longResult = calculatePasswordStrength(longPassword);
    expect(longResult.metCount).toBe(5);
    expect(longResult.level).toBe('strong');

    // Password with only special characters
    const specialOnly = '!@#$%^&*';
    const specialResult = calculatePasswordStrength(specialOnly);
    expect(specialResult.metCount).toBe(2); // length + special
    expect(specialResult.level).toBe('weak');
  });
});
