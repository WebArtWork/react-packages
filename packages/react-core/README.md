# @wawjs/react-core

React 19 essentials for App ITKP apps and sites, the React counterpart of `@wawjs/ngx-core`. Everything is safe
during server rendering and pre-rendering.

```bash
npm install @wawjs/react-core
```

The major version follows React: `19.x.y` needs React 19.

## What is inside

| Export                                                           | What it does                                                                                                                                                                                |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createStore()`, `store`                                         | Key-value storage over `localStorage` with a prefix (`waStore` by default). Returns the fallback during pre-rendering and when the browser blocks storage; broken JSON heals itself.        |
| `PageMeta`, `MetaProvider`                                       | Title, description, robots, canonical link, Open Graph and Twitter tags. React 19 moves them into `<head>`, in the browser and in pre-rendered HTML. `noindex` pages get no canonical link. |
| `JsonLd`                                                         | A schema.org JSON-LD block, escaped so data cannot close the script.                                                                                                                        |
| `buildAbsoluteUrl()`, `buildCanonicalUrl()`, `resolvePageMeta()` | The URL and merge rules `PageMeta` uses.                                                                                                                                                    |
| `createEmitter()`, `emitter`, `useEmitter()`                     | A synchronous event bus and a hook that listens while mounted.                                                                                                                              |
| `useOs()`, `detectOs()`, `detectBrowserOs()`                     | The visitor's operating system and form factor, `unknown` until hydration. A UX hint, not a security check.                                                                                 |
| `useHydrated()`, `isBrowser()`                                   | Render browser-only content only after hydration; guard browser APIs.                                                                                                                       |
| `useThemeMode()`, `setThemeMode()`, `themeModeScript()`          | Light and dark mode on `<html data-mode>`, saved under `theme.mode`, applied before first paint by an inline script.                                                                        |
| `startupScript()`, `releaseStartup()`, `startup.css`             | The startup screen that covers a first render that would change (for example a saved language), the same as `@wawjs/ngx-ui`.                                                                |

## Page meta

```tsx
import { MetaProvider, PageMeta } from '@wawjs/react-core';

export function App() {
	return (
		<MetaProvider
			value={{
				siteUrl: 'https://example.com',
				titleSuffix: ' | Example',
				image: '/share.webp',
			}}
		>
			<PageMeta title="About" description="Who we are" canonical="/about" />
			{/* page */}
		</MetaProvider>
	);
}
```

`canonical` is a path resolved against `siteUrl`; paths other than `/` get a trailing slash, the URL static hosts
serve pre-rendered pages under.

## Storage

```ts
import { createStore } from '@wawjs/react-core';

const store = createStore({ prefix: 'shop.' });

store.setJson('cart', [{ id: 1 }]);
const cart = store.getJson('cart', []);
```

## Theme mode and startup screen

Put both scripts inline in `index.html` (they run before the app), and load `startup.css` render-blocking:

```ts
import { startupScript, themeModeScript } from '@wawjs/react-core';
// For example in a Vite transformIndexHtml hook:
// <script>${themeModeScript('light')}</script>
// <script>${startupScript()}</script>
```

```ts
import '@wawjs/react-core/startup.css';
import { releaseStartup } from '@wawjs/react-core';

releaseStartup(); // once the first render is final
```

Demos: https://react-app.webart.work/core. Changes: [CHANGELOG.md](./CHANGELOG.md).
