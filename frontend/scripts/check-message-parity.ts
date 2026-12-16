import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SUPPORTED_LOCALES } from '../i18n/config';
import { validateMessageParity } from '../i18n/messages';

const messagesByLocale = Object.fromEntries(
	SUPPORTED_LOCALES.map((locale) => [
		locale,
		JSON.parse(readFileSync(resolve('messages', `${locale}.json`), 'utf8')) as unknown,
	]),
);

const issues = validateMessageParity(messagesByLocale);
if (issues.length > 0) {
	console.error(issues.join('\n'));
	process.exitCode = 1;
} else {
	console.log(`Translation messages are complete for: ${SUPPORTED_LOCALES.join(', ')}`);
}
