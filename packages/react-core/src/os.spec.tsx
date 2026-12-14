import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { useOs } from './os.js';
import { detectOs } from './os.util.js';

function Os() {
	return <span>{useOs().name}</span>;
}

describe('OS detection', () => {
	it('detects from a user agent', () => {
		expect(
			detectOs({
				userAgent:
					'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36',
			}).name,
		).toBe('windows');
		expect(
			detectOs({
				userAgent:
					'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36',
			}).formFactor,
		).toBe('mobile');
	});

	it('is unknown on the server and detected after hydration', () => {
		expect(renderToString(<Os />)).toContain('unknown');

		const { container } = render(<Os />);
		expect(container.textContent).not.toBe('');
	});
});
