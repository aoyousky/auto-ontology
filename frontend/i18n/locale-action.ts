import type { Locale } from './config';

export const getLocaleCookieUpdate = (locale: unknown, secure: boolean) => {
	if (locale !== 'en' && locale !== 'zh-CN') return null;
	return {
		name: 'NEXT_LOCALE',
		value: locale as Locale,
		options: {
			path: '/',
			sameSite: 'lax' as const,
			httpOnly: true,
			secure,
			maxAge: 60 * 60 * 24 * 365,
		},
	};
};
