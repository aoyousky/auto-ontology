// SPDX-FileCopyrightText: Copyright (c) 2024-2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import dayjs from 'dayjs';

export type DateInput = string | number | Date;

export const formatLocalizedDate = (value: DateInput, locale: string): string => {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) return 'Invalid Date';
	return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
};

export const formatDate = (value: DateInput, format = 'MMM DD YYYY'): string =>
	dayjs(value).format(format);
