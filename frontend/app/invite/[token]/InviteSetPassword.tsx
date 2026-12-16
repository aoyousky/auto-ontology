// SPDX-FileCopyrightText: Copyright (c) 2024-2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { TextInput } from '@/common/Input';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { invitationsApi } from '@/api/invitations';
import { authApi } from '@/api/auth';
import { Button } from '@/common/Button';
import { Icon, IconName } from '@/common/icons';
import { Size, ButtonTheme } from '@/enums/button';
import { InvitationKind } from '@/enums/invitation';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/common/LanguageSwitcher';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

type InviteSetPasswordProps = {
	token: string;
	email: string;
	kind: InvitationKind;
};

export const InviteSetPassword = ({ token, email, kind }: InviteSetPasswordProps) => {
	const t = useTranslations('invite');
	const router = useRouter();
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [savedWithoutSession, setSavedWithoutSession] = useState(false);

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (password !== confirm) {
			setError(t('passwordMismatch'));
			return;
		}
		if (password.length < MIN_PASSWORD_LENGTH) {
			setError(t('passwordMin', { length: MIN_PASSWORD_LENGTH }));
			return;
		}
		if (password.length > MAX_PASSWORD_LENGTH) {
			setError(t('passwordMax', { length: MAX_PASSWORD_LENGTH }));
			return;
		}

		setSubmitting(true);
		setError(null);
		const accepted = await invitationsApi.accept(token, password);
		if (accepted.error) {
			setError(accepted.message ?? t('acceptError'));
			setSubmitting(false);
			return;
		}

		const signedIn = await authApi.signInWithPassword(email, password);
		if (signedIn.error) {
			setSavedWithoutSession(true);
			setSubmitting(false);
			return;
		}

		router.push('/chat');
		router.refresh();
	};

	return (
		<div className="flex h-full w-full items-center justify-center bg-surface-default p-6">
			<div className="flex w-full max-w-sm flex-col items-center gap-6">
				<div className="self-end">
					<LanguageSwitcher />
				</div>
				<div className="flex items-center gap-2">
					<Icon name={IconName.NvidiaLogo} className="h-6 w-6" />
					<span className="text-xl font-semibold text-heading">Auto Ontology</span>
				</div>
				{savedWithoutSession ? (
					<div className="flex w-full flex-col gap-4">
						<p className="text-sm text-body">
							{kind === InvitationKind.Reset
								? t('passwordUpdated')
								: t('accountCreated')}
						</p>
						<Button
							theme={ButtonTheme.Primary}
							size={Size.REGULAR}
							type="button"
							onClick={() => router.push('/login')}
						>
							{t('signIn')}
						</Button>
					</div>
				) : (
					<form
						onSubmit={(event) => void handleSubmit(event)}
						className="flex w-full flex-col gap-4"
					>
						<p className="text-xs text-secondary">
							{kind === InvitationKind.Reset
								? t('setNewPassword', { email })
								: t('setPassword', { email })}
						</p>
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="invite-email"
								className="text-xs font-semibold text-body dark:text-secondary"
							>
								{t('email')}
							</label>
							<TextInput id="invite-email" type="email" readOnly value={email} />
						</div>
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="invite-password"
								className="text-xs font-semibold text-body dark:text-secondary"
							>
								{t('password')}
							</label>
							<TextInput
								id="invite-password"
								type="password"
								required
								minLength={MIN_PASSWORD_LENGTH}
								maxLength={MAX_PASSWORD_LENGTH}
								autoComplete="new-password"
								value={password}
								onChange={(event) => setPassword(event.target.value)}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="invite-password-confirm"
								className="text-xs font-semibold text-body dark:text-secondary"
							>
								{t('confirmPassword')}
							</label>
							<TextInput
								id="invite-password-confirm"
								type="password"
								required
								minLength={MIN_PASSWORD_LENGTH}
								maxLength={MAX_PASSWORD_LENGTH}
								autoComplete="new-password"
								value={confirm}
								onChange={(event) => setConfirm(event.target.value)}
							/>
						</div>
						{error ? <p className="text-xs text-error-text">{error}</p> : null}
						<Button
							theme={ButtonTheme.Primary}
							size={Size.REGULAR}
							type="submit"
							disabled={submitting}
						>
							{submitting
								? t('saving')
								: kind === InvitationKind.Reset
									? t('savePassword')
									: t('createPassword')}
						</Button>
					</form>
				)}
			</div>
		</div>
	);
};
