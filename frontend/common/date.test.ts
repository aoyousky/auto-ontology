import { describe, expect, it } from 'vitest';
import { formatLocalizedDate } from './date';

describe('formatLocalizedDate', () => {
	it('formats calendar dates for the selected locale', () => {
		const date = new Date('2026-04-05T12:00:00Z');
		expect(formatLocalizedDate(date, 'en')).toBe('Apr 5, 2026');
		expect(formatLocalizedDate(date, 'zh-CN')).toBe('2026年4月5日');
	});

	it('preserves a stable invalid-date result', () => {
		expect(formatLocalizedDate('not a date', 'zh-CN')).toBe('Invalid Date');
	});
});
