import { useCallback, useSyncExternalStore } from 'react';
import { isBrowser } from './platform.js';

export type ThemeMode = 'light' | 'dark';

/**
 * The key the mode is saved under. It has no store prefix, because the inline script in `index.html` reads it
 * before the app loads, to set `<html data-mode>` before first paint.
 */
export const THEME_MODE_KEY = 'theme.mode';

const _listeners = new Set<() => void>();

const _read = (): ThemeMode =>
	isBrowser() && document.documentElement.getAttribute('data-mode') === 'dark' ? 'dark' : 'light';

/** Sets `<html data-mode>` and saves the choice. Components using `useThemeMode()` update. */
export function setThemeMode(mode: ThemeMode): void {
	if (!isBrowser()) return;

	document.documentElement.setAttribute('data-mode', mode);

	try {
		localStorage.setItem(THEME_MODE_KEY, mode);
	} catch {
		// Storage blocked: the mode still applies until the page is closed.
	}

	_listeners.forEach(listener => listener());
}

const _subscribe = (listener: () => void) => {
	_listeners.add(listener);

	return () => {
		_listeners.delete(listener);
	};
};

/**
 * The light or dark mode and its setter. The pre-rendered HTML and the hydration render use `light`; styles that
 * must be right before hydration read `html[data-mode]` instead (the inline script sets it before first paint).
 */
export function useThemeMode(): [ThemeMode, (mode: ThemeMode) => void] {
	const mode = useSyncExternalStore(_subscribe, _read, () => 'light' as const);

	return [mode, useCallback((next: ThemeMode) => setThemeMode(next), [])];
}

/**
 * The inline `<head>` script that applies the saved mode before first paint. Put it in `index.html`; it falls back
 * to `fallback` when nothing is saved or storage is blocked.
 */
export function themeModeScript(fallback: ThemeMode = 'light'): string {
	return `try{var m=localStorage.getItem('${THEME_MODE_KEY}');document.documentElement.setAttribute('data-mode',m==='dark'||m==='light'?m:'${fallback}')}catch(e){document.documentElement.setAttribute('data-mode','${fallback}')}`;
}
