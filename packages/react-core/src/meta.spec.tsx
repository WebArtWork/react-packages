import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
	buildAbsoluteUrl,
	buildCanonicalUrl,
	JsonLd,
	MetaProvider,
	PageMeta,
	resolvePageMeta,
} from './meta.js';

describe('URLs', () => {
	it('builds absolute URLs', () => {
		expect(buildAbsoluteUrl('https://x.com/', '/logo.png')).toBe('https://x.com/logo.png');
		expect(buildAbsoluteUrl('https://x.com', 'logo.png')).toBe('https://x.com/logo.png');
		expect(buildAbsoluteUrl('https://x.com', 'https://cdn.com/a.png')).toBe(
			'https://cdn.com/a.png',
		);
		expect(buildAbsoluteUrl('https://x.com', ' ')).toBeUndefined();
	});

	it('builds canonical URLs with a trailing slash, like static hosts serve them', () => {
		expect(buildCanonicalUrl('https://x.com/', '/')).toBe('https://x.com');
		expect(buildCanonicalUrl('https://x.com', '/about?a=1#b')).toBe('https://x.com/about/');
		expect(buildCanonicalUrl('https://x.com', 'about/')).toBe('https://x.com/about/');
	});
});

describe('resolvePageMeta', () => {
	const defaults = {
		siteUrl: 'https://x.com',
		titleSuffix: ' | X',
		description: 'Default',
		image: '/share.webp',
	};

	it('merges the page over the defaults', () => {
		expect(resolvePageMeta(defaults, { title: 'About', canonical: '/about' })).toEqual({
			title: 'About | X',
			description: 'Default',
			image: 'https://x.com/share.webp',
			robots: undefined,
			canonical: 'https://x.com/about/',
			type: 'website',
			twitterCard: 'summary_large_image',
		});
	});

	it('drops the suffix with an empty titleSuffix', () => {
		expect(resolvePageMeta(defaults, { title: 'X: home', titleSuffix: '' }).title).toBe(
			'X: home',
		);
	});

	it('gives noindex pages no canonical URL', () => {
		expect(
			resolvePageMeta(defaults, { robots: 'noindex, nofollow', canonical: '/404' }).canonical,
		).toBeUndefined();
	});
});

describe('PageMeta', () => {
	it('puts the tags into the head in the browser', () => {
		render(
			<MetaProvider value={{ siteUrl: 'https://x.com', titleSuffix: ' | X' }}>
				<PageMeta title="Home" description="Desc" canonical="/" image="/a.png" />
			</MetaProvider>,
		);

		expect(document.title).toBe('Home | X');
		expect(
			document.head.querySelector('meta[name="description"]')?.getAttribute('content'),
		).toBe('Desc');
		expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
			'https://x.com',
		);
		expect(
			document.head.querySelector('meta[property="og:image"]')?.getAttribute('content'),
		).toBe('https://x.com/a.png');
	});

	it('renders the tags first in server output, where the pre-render step moves them into the head', () => {
		const html = renderToString(
			<div>
				<PageMeta title="Home" description="Desc" />
				<h1>Hi</h1>
			</div>,
		);

		expect(html.startsWith('<title>Home</title>')).toBe(true);
		expect(html).toContain('<div><h1>Hi</h1></div>');
	});
});

describe('JsonLd', () => {
	it('escapes < so data cannot close the script', () => {
		const html = renderToString(<JsonLd data={{ name: '</script><b>' }} />);

		expect(html).toContain('\\u003c/script>\\u003cb>');
		expect(html).not.toContain('</script><b>');
	});
});
