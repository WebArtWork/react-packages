import { isBrowser, store as defaultStore } from '@wawjs/react-core';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from 'react';
import type {
	Language,
	TranslateConfig,
	TranslateParams,
	TranslateState,
	Translations,
} from './translate.interface.js';

/** The store key of the chosen language (`waStoretranslate.language` with the default store prefix). */
export const LANGUAGE_STORE_KEY = 'translate.language';

const TranslateContext = createContext<TranslateState | null>(null);

/** Replaces `{name}` with `params.name`; unknown placeholders stay as they are. */
export function interpolate(text: string, params?: TranslateParams): string {
	if (!params) return text;

	return text.replace(/\{(\w+)\}/g, (match, key: string) =>
		key in params ? String(params[key]) : match,
	);
}

/** The `<html lang>` value of a language code. */
export function htmlLangOf(languages: Language[], code: string): string {
	return languages.find(language => language.code === code)?.htmlLang ?? code;
}

/**
 * Provides translations to the app. The first render, in the browser and during pre-rendering, uses the default
 * language, so hydration matches the pre-rendered HTML; the saved language is applied right after.
 */
export function TranslateProvider({
	config,
	children,
}: {
	config: TranslateConfig;
	children?: ReactNode;
}) {
	const store = config.store ?? defaultStore;
	const [language, setLanguageState] = useState(config.defaultLanguage);
	const [dictionaries, setDictionaries] = useState<Record<string, Translations>>(
		() => config.translations ?? {},
	);
	const [ready, setReady] = useState(false);
	const dictionariesRef = useRef(dictionaries);
	const configRef = useRef(config);

	useEffect(() => {
		dictionariesRef.current = dictionaries;
		configRef.current = config;
	});

	const ensure = useCallback(async (code: string): Promise<boolean> => {
		if (dictionariesRef.current[code]) return true;

		const load = configRef.current.load;

		if (!load) return code === configRef.current.defaultLanguage;

		try {
			const dictionary = await load(code);

			dictionariesRef.current = { ...dictionariesRef.current, [code]: dictionary };
			setDictionaries(dictionariesRef.current);

			return true;
		} catch {
			return false;
		}
	}, []);

	const setLanguage = useCallback(
		async (code: string) => {
			if (!configRef.current.languages.some(item => item.code === code)) return;
			if (!(await ensure(code))) return;

			setLanguageState(code);
			store.set(LANGUAGE_STORE_KEY, code);
		},
		[ensure, store],
	);

	useEffect(() => {
		let cancelled = false;
		const saved = config.restore === false ? null : store.get(LANGUAGE_STORE_KEY);

		if (!saved || saved === config.defaultLanguage) {
			setReady(true);
			return;
		}

		ensure(saved).then(found => {
			if (cancelled) return;

			if (found && config.languages.some(item => item.code === saved))
				setLanguageState(saved);

			setReady(true);
		});

		return () => {
			cancelled = true;
		};
		// Runs once after hydration; later changes go through setLanguage.
	}, []);

	useEffect(() => {
		if (isBrowser()) document.documentElement.lang = htmlLangOf(config.languages, language);
	}, [config.languages, language]);

	const value = useMemo<TranslateState>(() => {
		const dictionary = dictionaries[language] ?? {};

		return {
			t: (text, params) => interpolate(dictionary[text] ?? text, params),
			language,
			defaultLanguage: config.defaultLanguage,
			languages: config.languages,
			setLanguage,
			ready,
		};
	}, [config.defaultLanguage, config.languages, dictionaries, language, ready, setLanguage]);

	return <TranslateContext.Provider value={value}>{children}</TranslateContext.Provider>;
}

/** The translation state of the nearest `TranslateProvider`. */
export function useTranslate(): TranslateState {
	const state = useContext(TranslateContext);

	if (!state) throw new Error('useTranslate() needs a <TranslateProvider> above it.');

	return state;
}

/** Translates its text child: `<T>Save</T>`. Use `useTranslate().t` for attributes and placeholders. */
export function T({ children, params }: { children: string; params?: TranslateParams }) {
	return <>{useTranslate().t(children, params)}</>;
}
