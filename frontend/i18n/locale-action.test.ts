import { describe, expect, it } from 'vitest';
import { getLocaleCookieUpdate } from './locale-action';

describe('locale cookie updates', () => {
	it('creates a persistent root-scoped cookie for supported locales', () => {
		expect(getLocaleCookieUpdate('en', false)).toEqual({
			name: 'NEXT_LOCALE',
			value: 'en',
			options: {
				path: '/',
				sameSite: 'lax',
				httpOnly: true,
				secure: false,
				maxAge: 60 * 60 * 24 * 365,
			},
		});
	});

	it('sets secure cookies in production', () => {
		expect(getLocaleCookieUpdate('zh-CN', true)?.options.secure).toBe(true);
	});

	it('does not create a cookie update for unsupported values', () => {
		expect(getLocaleCookieUpdate('fr', false)).toBeNull();
		expect(getLocaleCookieUpdate(undefined, false)).toBeNull();
	});
});
