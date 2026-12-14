import { useSyncExternalStore } from 'react';

const _subscribe = () => () => {};

/**
 * False during server rendering, pre-rendering and the hydration render; true after that. Render browser-only
 * content (values read from `localStorage`, the user agent, the window size) only when it is true, so the
 * hydrated HTML matches the pre-rendered HTML.
 */
export function useHydrated(): boolean {
	return useSyncExternalStore(
		_subscribe,
		() => true,
		() => false,
	);
}
