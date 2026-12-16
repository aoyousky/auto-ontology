'use server';

import { cookies } from 'next/headers';
import { getLocaleCookieUpdate } from '@/i18n/locale-action';
import type { Locale } from '@/i18n/config';

export const setLocale = async (locale: Locale): Promise<void> => {
	const update = getLocaleCookieUpdate(locale, process.env.NODE_ENV === 'production');
	if (!update) return;
	(await cookies()).set(update.name, update.value, update.options);
};
