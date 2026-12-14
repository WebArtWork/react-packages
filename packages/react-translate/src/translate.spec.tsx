import { createStore } from '@wawjs/react-core';
import { act, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
	interpolate,
	LANGUAGE_STORE_KEY,
	T,
	TranslateProvider,
	useTranslate,
} from './translate.js';
import type { TranslateConfig } from './translate.interface.js';

const languages = [
	{ code: 'ua', name: 'Ukrainian', nativeName: 'Українська', htmlLang: 'uk' },
	{ code: 'en', name: 'English', nativeName: 'English' },
];

const config = (extra: Partial<TranslateConfig> = {}): TranslateConfig => ({
	languages,
	defaultLanguage: 'ua',
	translations: { ua: { Save: 'Зберегти', 'Hello {name}': 'Привіт, {name}' }, en: {} },
	...extra,
});

function Page() {
	const { t, language, setLanguage, ready } = useTranslate();

	return (
		<div>
			<h1>{t('Save')}</h1>
			<p>{t('Hello {name}', { name: 'Kyiv' })}</p>
			<span data-testid="language">{language}</span>
			<span data-testid="ready">{String(ready)}</span>
			<T>Missing text</T>
			<button type="button" onClick={() => setLanguage(language === 'ua' ? 'en' : 'ua')}>
				switch
			</button>
		</div>
	);
}

describe('interpolate', () => {
	it('fills known placeholders and keeps unknown ones', () => {
		expect(interpolate('{a} and {b}', { a: 1 })).toBe('1 and {b}');
		expect(interpolate('plain')).toBe('plain');
	});
});

describe('TranslateProvider', () => {
	it('renders the default language on the server', () => {
		const html = renderToString(
			<TranslateProvider config={config()}>
				<Page />
			</TranslateProvider>,
		);

		expect(html).toContain('Зберегти');
		expect(html).toContain('Привіт, Kyiv');
		expect(html).toContain('Missing text');
	});

	it('switches, saves the choice and sets <html lang>', async () => {
		render(
			<TranslateProvider config={config()}>
				<Page />
			</TranslateProvider>,
		);

		await waitFor(() => expect(screen.getByTestId('ready').textContent).toBe('true'));
		expect(document.documentElement.lang).toBe('uk');

		await act(async () => screen.getByRole('button').click());

		expect(screen.getByRole('heading').textContent).toBe('Save');
		expect(localStorage.getItem('waStore' + LANGUAGE_STORE_KEY)).toBe('en');
		expect(document.documentElement.lang).toBe('en');
	});

	it('restores the saved language after hydration, loading it when it is not bundled', async () => {
		createStore().set(LANGUAGE_STORE_KEY, 'en');
		const load = vi.fn(async () => ({ Save: 'Save it' }));

		render(
			<TranslateProvider
				config={config({ translations: { ua: { Save: 'Зберегти' } }, load })}
			>
				<Page />
			</TranslateProvider>,
		);

		expect(screen.getByTestId('ready').textContent).toBe('false');
		await waitFor(() => expect(screen.getByRole('heading').textContent).toBe('Save it'));
		expect(screen.getByTestId('ready').textContent).toBe('true');
		expect(load).toHaveBeenCalledWith('en');
	});

	it('ignores a saved language the app does not offer', async () => {
		createStore().set(LANGUAGE_STORE_KEY, 'de');

		render(
			<TranslateProvider config={config()}>
				<Page />
			</TranslateProvider>,
		);

		await waitFor(() => expect(screen.getByTestId('ready').textContent).toBe('true'));
		expect(screen.getByTestId('language').textContent).toBe('ua');
	});

	it('throws a clear error without a provider', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(() => render(<Page />)).toThrow(
			'useTranslate() needs a <TranslateProvider> above it.',
		);
	});
});
