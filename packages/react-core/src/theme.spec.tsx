import { act, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { setThemeMode, themeModeScript, useThemeMode, THEME_MODE_KEY } from './theme.js';

function Mode() {
	const [mode, setMode] = useThemeMode();

	return (
		<button type="button" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>
			{mode}
		</button>
	);
}

describe('theme mode', () => {
	it('renders light on the server', () => {
		expect(renderToString(<Mode />)).toContain('light');
	});

	it('reads, sets and saves the mode', () => {
		document.documentElement.setAttribute('data-mode', 'dark');
		const { getByRole } = render(<Mode />);

		expect(getByRole('button').textContent).toBe('dark');

		act(() => getByRole('button').click());
		expect(getByRole('button').textContent).toBe('light');
		expect(document.documentElement.getAttribute('data-mode')).toBe('light');
		expect(localStorage.getItem(THEME_MODE_KEY)).toBe('light');

		act(() => setThemeMode('dark'));
		expect(getByRole('button').textContent).toBe('dark');
	});

	it('gives an inline script that applies the saved mode', () => {
		localStorage.setItem(THEME_MODE_KEY, 'dark');
		new Function(themeModeScript())();
		expect(document.documentElement.getAttribute('data-mode')).toBe('dark');

		localStorage.removeItem(THEME_MODE_KEY);
		new Function(themeModeScript('light'))();
		expect(document.documentElement.getAttribute('data-mode')).toBe('light');
	});
});
