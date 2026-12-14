# AI usage guide for @wawjs/react-translate

Context for coding agents in a React 19 project that depends on `@wawjs/react-translate`.

## Agent instructions

```md
- Every visible string is translatable. The English source text is the key; `src/i18n/<lang>.json` holds one
  object map per language (`{ "Save": "Зберегти" }`). Add the translation of every new string in the same change.
- Translate with `const { t } = useTranslate()` and `t('English text')`, or `<T>English text</T>` for a text child.
  Use `{name}` placeholders with `t('Hello {name}', { name })` instead of joining strings.
- The app has one `<TranslateProvider config={{ languages, defaultLanguage, translations, load }}>`. Bundle the
  default language in `translations` so pre-rendered HTML is translated; other languages may load on demand.
- Switch with `setLanguage(code)`; it saves the choice and sets `<html lang>`. Do not write the language to
  storage yourself.
- The first render always uses the default language (so hydration matches the pre-rendered HTML); the saved one
  applies right after and `ready` becomes true. Release the startup screen on `ready`.
- Never use the em dash in any language.
```
