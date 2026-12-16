import { describe, expect, it } from 'vitest';
import { validateMessageParity } from './messages';

describe('translation message parity', () => {
	it('accepts matching nested keys and string messages', () => {
		expect(
			validateMessageParity({
				en: { common: { language: 'Language' } },
				'zh-CN': { common: { language: '语言' } },
			}),
		).toEqual([]);
	});

	it('reports missing keys by locale and path', () => {
		const issues = validateMessageParity({
			en: { common: { language: 'Language', signIn: 'Sign in' } },
			'zh-CN': { common: { language: '语言' } },
		});

		expect(issues).toContain('zh-CN is missing common.signIn');
	});

	it('reports non-string message leaves', () => {
		const issues = validateMessageParity({
			en: { common: { language: 'Language' } },
			'zh-CN': { common: { language: 42 } },
		});

		expect(issues).toContain('zh-CN common.language must be a string');
	});
});
