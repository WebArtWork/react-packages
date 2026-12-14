import { createContext, useContext, type ReactNode } from 'react';

/** What a page tells search engines and link previews. */
export interface PageMetaData {
	title?: string;
	/** Added after `title` (for example ` | Company`). An empty string drops the default suffix. */
	titleSuffix?: string;
	description?: string;
	/** Absolute or site-relative URL of the share image. */
	image?: string;
	robots?: string;
	/** Absolute canonical URL, or a path that is resolved against `siteUrl`. */
	canonical?: string;
	/** `og:type`, default `website`. */
	type?: string;
	/** `twitter:card`, default `summary_large_image` when there is an image. */
	twitterCard?: string;
}

export interface MetaDefaults extends PageMetaData {
	/** `https://example.com`; makes canonical and image URLs absolute. */
	siteUrl?: string;
}

const MetaContext = createContext<MetaDefaults>({});

/** Sets the defaults every `PageMeta` below it starts from. */
export function MetaProvider({ value, children }: { value: MetaDefaults; children?: ReactNode }) {
	return <MetaContext.Provider value={value}>{children}</MetaContext.Provider>;
}

export function useMetaDefaults(): MetaDefaults {
	return useContext(MetaContext);
}

const _absoluteUrlPattern = /^https?:\/\//i;

const _trimTrailingSlash = (value: string): string =>
	value.endsWith('/') ? value.slice(0, -1) : value;

/** `siteUrl` + `value`, unless `value` is already absolute. Empty values give `undefined`. */
export function buildAbsoluteUrl(
	siteUrl: string,
	value: string | null | undefined,
): string | undefined {
	if (typeof value !== 'string' || !value.trim()) return undefined;

	const normalized = value.trim();

	if (_absoluteUrlPattern.test(normalized)) return normalized;

	return `${_trimTrailingSlash(siteUrl)}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}

/**
 * Absolute canonical URL of a path. Paths other than `/` end with `/`, because pre-rendered pages are served from
 * `<path>/index.html` and static hosts such as GitHub Pages redirect `/about` to `/about/`.
 */
export function buildCanonicalUrl(siteUrl: string, url: string): string {
	const path = url.split(/[?#]/)[0] || '/';
	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	const site = _trimTrailingSlash(siteUrl);

	if (normalizedPath === '/') return site;

	return `${site}${normalizedPath.endsWith('/') ? normalizedPath : `${normalizedPath}/`}`;
}

/** Merges the page values over the defaults and resolves the URLs; the result is what `PageMeta` renders. */
export function resolvePageMeta(defaults: MetaDefaults, page: PageMetaData): PageMetaData {
	const merged = { ...defaults, ...page };
	const siteUrl = defaults.siteUrl ?? '';
	const suffix = page.titleSuffix ?? defaults.titleSuffix ?? '';
	const noindex = /\bnoindex\b/i.test(merged.robots ?? '');
	const image = siteUrl ? buildAbsoluteUrl(siteUrl, merged.image) : merged.image;
	const canonical = noindex
		? undefined
		: page.canonical && (_absoluteUrlPattern.test(page.canonical) || !siteUrl)
			? page.canonical
			: siteUrl && page.canonical
				? buildCanonicalUrl(siteUrl, page.canonical)
				: undefined;

	return {
		title: merged.title ? `${merged.title}${suffix}` : undefined,
		description: merged.description,
		image,
		robots: merged.robots,
		canonical,
		type: merged.type ?? 'website',
		twitterCard: merged.twitterCard ?? (image ? 'summary_large_image' : 'summary'),
	};
}

/**
 * Renders the head tags of a page: title, description, robots, canonical link and the Open Graph and
 * Twitter copies. React 19 moves them into `<head>`, in the browser and in the pre-rendered HTML. A page that
 * asks not to be indexed (`noindex`) gets neither a canonical link nor `og:url`.
 */
export function PageMeta(props: PageMetaData) {
	const meta = resolvePageMeta(useMetaDefaults(), props);

	return (
		<>
			{meta.title && <title>{meta.title}</title>}
			{meta.title && <meta property="og:title" content={meta.title} />}
			{meta.title && <meta name="twitter:title" content={meta.title} />}
			{meta.description && <meta name="description" content={meta.description} />}
			{meta.description && <meta property="og:description" content={meta.description} />}
			{meta.description && <meta name="twitter:description" content={meta.description} />}
			{meta.image && <meta property="og:image" content={meta.image} />}
			{meta.image && <meta name="twitter:image" content={meta.image} />}
			{meta.robots && <meta name="robots" content={meta.robots} />}
			{meta.canonical && <link rel="canonical" href={meta.canonical} />}
			{meta.canonical && <meta property="og:url" content={meta.canonical} />}
			<meta property="og:type" content={meta.type} />
			<meta name="twitter:card" content={meta.twitterCard} />
		</>
	);
}

/**
 * A schema.org JSON-LD block. `<` is escaped, so text from data files can never close the script element.
 */
export function JsonLd({ data, id }: { data: Record<string, unknown>; id?: string }) {
	return (
		<script
			id={id}
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
		/>
	);
}
