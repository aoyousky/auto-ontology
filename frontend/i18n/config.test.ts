import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isLocale, resolveLocale } from './config';

describe('locale configuration', () => {
	it('supports English and Simplified Chinese', () => {
		expect(SUPPORTED_LOCALES).toEqual(['en', 'zh-CN']);
	});

	it('recognizes only supported locale values', () => {
		expect(isLocale('en')).toBe(true);
		expect(isLocale('zh-CN')).toBe(true);
		expect(isLocale('zh')).toBe(false);
		expect(isLocale(undefined)).toBe(false);
	});

	it('defaults unknown or missing values to Simplified Chinese', () => {
		expect(DEFAULT_LOCALE).toBe('zh-CN');
		expect(resolveLocale('fr')).toBe('zh-CN');
		expect(resolveLocale(undefined)).toBe('zh-CN');
		expect(resolveLocale('en')).toBe('en');
	});
});
