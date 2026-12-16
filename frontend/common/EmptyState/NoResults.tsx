// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import Image from 'next/image';
import { useTranslations } from 'next-intl';

type NoResultsProps = {
	message?: string;
	className?: string;
};

/** Search empty state with the product artwork and a localized default message. */
export const NoResults = ({ message, className = '' }: NoResultsProps) => {
	const t = useTranslations('search');
	return (
		<div
			role="status"
			className={
				'flex w-full flex-col items-center justify-center gap-4 pb-16 text-center ' +
				className
			}
		>
			<Image
				src="/empty-state/no-results-light.svg"
				alt=""
				width={359}
				height={166}
				unoptimized
				className="block dark:hidden"
			/>
			<Image
				src="/empty-state/no-results-dark.svg"
				alt=""
				width={359}
				height={166}
				unoptimized
				className="hidden dark:block"
			/>
			<p className="text-sm text-body">{message ?? t('noResults')}</p>
		</div>
	);
};
