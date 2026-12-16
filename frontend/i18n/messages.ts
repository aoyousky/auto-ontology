import { SUPPORTED_LOCALES } from './config';

type Messages = Record<string, unknown>;

const collectMessagePaths = (
	value: unknown,
	locale: string,
	path: string,
	paths: Set<string>,
	issues: string[],
): void => {
	if (typeof value === 'string') {
		paths.add(path);
		return;
	}

	if (value === null || typeof value !== 'object' || Array.isArray(value)) {
		issues.push(`${locale} ${path || '<root>'} must be a string or namespace`);
		return;
	}

	for (const [key, child] of Object.entries(value)) {
		const childPath = path ? `${path}.${key}` : key;
		if (child && typeof child === 'object' && !Array.isArray(child)) {
			collectMessagePaths(child, locale, childPath, paths, issues);
		} else if (typeof child === 'string') {
			paths.add(childPath);
		} else {
			issues.push(`${locale} ${childPath} must be a string`);
		}
	}
};

export const validateMessageParity = (
	messagesByLocale: Record<string, unknown>,
	locales: readonly string[] = SUPPORTED_LOCALES,
): string[] => {
	const issues: string[] = [];
	const pathsByLocale = new Map<string, Set<string>>();

	for (const locale of locales) {
		const messages: unknown = messagesByLocale[locale];
		if (!messages || typeof messages !== 'object' || Array.isArray(messages)) {
			issues.push(`${locale} messages must be an object`);
			pathsByLocale.set(locale, new Set());
			continue;
		}

		const paths = new Set<string>();
		collectMessagePaths(messages, locale, '', paths, issues);
		pathsByLocale.set(locale, paths);
	}

	const referenceLocale = locales[0];
	const referencePaths = pathsByLocale.get(referenceLocale) ?? new Set<string>();
	for (const locale of locales.slice(1)) {
		const paths = pathsByLocale.get(locale) ?? new Set<string>();
		for (const path of referencePaths) {
			if (!paths.has(path)) issues.push(`${locale} is missing ${path}`);
		}
		for (const path of paths) {
			if (!referencePaths.has(path)) issues.push(`${locale} has extra ${path}`);
		}
	}

	return issues.sort();
};
