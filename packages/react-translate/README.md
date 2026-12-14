# @wawjs/react-translate

Translations for React 19 apps and sites, the React counterpart of `@wawjs/ngx-translate`. The English source
text is the key, each language is a JSON object map (`{ "Save": "Зберегти" }`), and the first render uses the
default language, so hydration matches pre-rendered HTML.

```bash
npm install @wawjs/react-translate
```

The major version follows React: `19.x.y` needs React 19. It depends on `@wawjs/react-core` (the saved language
lives in its store).

## Setup

```tsx
import { TranslateProvider } from '@wawjs/react-translate';
import ua from './i18n/ua.json';

const languages = [
	{ code: 'ua', name: 'Ukrainian', nativeName: 'Українська', htmlLang: 'uk' },
	{ code: 'en', name: 'English', nativeName: 'English' },
];

export function App({ children }) {
	return (
		<TranslateProvider
			config={{
				languages,
				defaultLanguage: 'ua',
				translations: { ua },
				load: code => import(`./i18n/${code}.json`).then(m => m.default),
			}}
		>
			{children}
		</TranslateProvider>
	);
}
```

## Use

```tsx
import { T, useTranslate } from '@wawjs/react-translate';

function SaveButton() {
	const { t } = useTranslate();

	return (
		<button aria-label={t('Save the city')}>
			<T>Save</T>
		</button>
	);
}
```

- `t(text, params)` translates and fills `{name}` placeholders; a missing translation shows the English text.
- `setLanguage(code)` loads the language if needed, switches, saves the choice (`translate.language`) and sets
  `<html lang>` (from `htmlLang`).
- `ready` is false until the saved language is applied after hydration: release a startup screen then
  (`releaseStartup()` from `@wawjs/react-core`).

Demos: https://react-app.webart.work/translate. Changes: [CHANGELOG.md](./CHANGELOG.md).
