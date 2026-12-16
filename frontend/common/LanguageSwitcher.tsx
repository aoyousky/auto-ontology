'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { setLocale } from '@/app/actions/locale';
import type { Locale } from '@/i18n/config';

export const LanguageSwitcher = ({ className = '' }: { className?: string }) => {
	const locale = useLocale() as Locale;
	const t = useTranslations('common');
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	return (
		<label className={className}>
			<span className="sr-only">{t('language')}</span>
			<select
				aria-label={t('language')}
				value={locale}
				disabled={isPending}
				onChange={(event) => {
					const nextLocale = event.target.value as Locale;
					startTransition(async () => {
						await setLocale(nextLocale);
						router.refresh();
					});
				}}
				className="rounded border border-action bg-surface-default px-2 py-1 text-xs text-body"
			>
				<option value="zh-CN">{t('simplifiedChinese')}</option>
				<option value="en">{t('english')}</option>
			</select>
		</label>
	);
};
