import { describe, it, expect } from 'vitest';
import { validateCard, detectCardBrand, formatCardNumber } from './cardUtils';

describe('cardUtils', () => {
    describe('detectCardBrand', () => {
        it('should detect Visa', () => {
            expect(detectCardBrand('4242')).toBe('Visa');
        });
        it('should detect Mastercard', () => {
            expect(detectCardBrand('5100')).toBe('MasterCard');
        });
        it('should detect Amex', () => {
            expect(detectCardBrand('3400')).toBe('American Express');
        });
        it('should return Unknown for others', () => {
            expect(detectCardBrand('1234')).toBe('Unknown');
        });
    });

    describe('formatCardNumber', () => {
        it('should format card number with spaces', () => {
            expect(formatCardNumber('1234567812345678')).toBe('1234 5678 1234 5678');
        });
        it('should remove non-digits', () => {
            expect(formatCardNumber('1234-abcd')).toBe('1234');
        });
        it('should limit length to 19 characters', () => {
            expect(formatCardNumber('1234567812345678123456')).toBe('1234 5678 1234 5678');
            // 16 digits + 3 spaces = 19 chars
        });
    });

    describe('validateCard', () => {
        it('should validate correct card number', () => {
            // Valid Visa (Test card)
            expect(validateCard('4242424242424242')).toBe(true);
        });

        it('should invalidate incorrect length', () => {
            expect(validateCard('4242')).toBe(false);
        });

        it('should invalidate incorrect Luhn check', () => {
            expect(validateCard('4242424242424241')).toBe(false);
        });

        it('should handle spaces in input', () => {
            expect(validateCard('4242 4242 4242 4242')).toBe(true);
        });
    });
});
