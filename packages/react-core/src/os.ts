import { useMemo } from 'react';
import type { OsInfo } from './os.interface.js';
import { detectOs } from './os.util.js';
import { useHydrated } from './hydrated.js';
import { isBrowser } from './platform.js';

interface NavigatorWithHints extends Navigator {
	userAgentData?: { platform?: string };
}

/** The operating system of this browser, or `unknown` during pre-rendering. A UX hint, never a security check. */
export function detectBrowserOs(): OsInfo {
	if (!isBrowser()) return detectOs();

	const navigatorWithHints = navigator as NavigatorWithHints;

	return detectOs({
		userAgent: navigator.userAgent,
		platform: navigatorWithHints.userAgentData?.platform,
		maxTouchPoints: navigator.maxTouchPoints,
	});
}

/**
 * The operating system of the visitor (download buttons, store links, install steps). It is `unknown` during
 * pre-rendering and the hydration render, then the detected value.
 */
export function useOs(): OsInfo {
	const hydrated = useHydrated();

	return useMemo(() => (hydrated ? detectBrowserOs() : detectOs()), [hydrated]);
}
