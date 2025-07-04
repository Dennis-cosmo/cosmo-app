# Internationalization (i18n) System

This document explains how the internationalization system works in the Cosmo web application and how to use it effectively.

## Overview

The application uses a custom i18n system built with React Context that supports:

- Multiple languages (currently English and Spanish)
- Dynamic language switching
- Variable interpolation
- Array support for lists of translated items
- Type-safe translations

## Architecture

### Core Components

1. **I18nProvider** (`src/providers/I18nProvider.tsx`)

   - Manages the current language state
   - Provides translation functions
   - Handles locale loading and fallbacks

2. **useTranslation Hook** (`src/hooks/useTranslation.ts`)

   - Simple hook that returns translation functions
   - Used in components to access translations

3. **LanguageSelector Component** (`src/components/ui/LanguageSelector.tsx`)
   - UI component for language switching
   - Shows country flags and language names
   - Compact mode available for headers

### Translation Files

Translation files are stored in `src/locales/[language]/common.json`:

```
src/locales/
├── en/
│   └── common.json
└── es/
    └── common.json
```

## Usage

### Basic Translation

```tsx
import { useTranslation } from "../hooks/useTranslation";

function MyComponent() {
  const { t } = useTranslation();

  return <h1>{t("navigation.home")}</h1>;
}
```

### Variable Interpolation

```tsx
// Translation file: "welcome": "Hello, {name}!"
const message = t("welcome", { name: "John" });
// Result: "Hello, John!"
```

### Array Translations

```tsx
// Translation file: "features": ["Feature 1", "Feature 2", "Feature 3"]
const { tArray } = useTranslation();
const features = tArray("features");

return (
  <ul>
    {features.map((feature, index) => (
      <li key={index}>{feature}</li>
    ))}
  </ul>
);
```

### Language Detection

The system automatically detects the user's preferred language using:

1. Previously saved language preference (localStorage)
2. Browser language settings
3. Falls back to English as default

## Translation File Structure

### English (`src/locales/en/common.json`)

```json
{
  "navigation": {
    "home": "Home",
    "dashboard": "Dashboard",
    "settings": "Settings"
  },
  "auth": {
    "login": "Login",
    "logout": "Logout"
  },
  "landing": {
    "hero": {
      "title": "Welcome to Cosmo",
      "subtitle": "Your sustainable finance platform"
    }
  }
}
```

### Spanish (`src/locales/es/common.json`)

```json
{
  "navigation": {
    "home": "Inicio",
    "dashboard": "Panel",
    "settings": "Configuración"
  },
  "auth": {
    "login": "Iniciar sesión",
    "logout": "Cerrar sesión"
  },
  "landing": {
    "hero": {
      "title": "Bienvenido a Cosmo",
      "subtitle": "Tu plataforma de finanzas sostenibles"
    }
  }
}
```

## API Reference

### useTranslation Hook

```tsx
const { t, tArray, currentLanguage } = useTranslation();
```

#### Functions

- **`t(key: string, variables?: Record<string, any>): string`**

  - Translates a key with optional variable interpolation
  - Returns the translated string or the key if translation is missing

- **`tArray(key: string): string[]`**
  - Returns an array of translated strings
  - Useful for lists and multiple items

#### Properties

- **`currentLanguage: string`**
  - Current language code ("en" or "es")

### LanguageSelector Component

```tsx
<LanguageSelector compact={true} className="mr-2" />
```

#### Props

- **`compact?: boolean`** - Shows compact version without text labels
- **`className?: string`** - Additional CSS classes

## Adding New Languages

1. Create a new folder in `src/locales/` with the language code (e.g., `fr` for French)
2. Add a `common.json` file with translations
3. Update the `SUPPORTED_LANGUAGES` array in `I18nProvider.tsx`
4. Add the language option to `LanguageSelector.tsx`

Example for French:

```bash
mkdir src/locales/fr
cp src/locales/en/common.json src/locales/fr/common.json
# Translate the content in fr/common.json
```

## Adding New Translation Keys

1. Add the key to both language files (`en/common.json` and `es/common.json`)
2. Use descriptive, nested keys following the existing structure
3. Test with both languages to ensure translations work correctly

### Naming Convention

- Use dot notation for nested objects: `navigation.dashboard`
- Group related translations together: `auth.login`, `auth.logout`
- Use descriptive names: `landing.hero.title` instead of `title1`

## Best Practices

### 1. Consistent Key Structure

Keep the same structure across all language files:

```json
{
  "section": {
    "subsection": {
      "key": "value"
    }
  }
}
```

### 2. Variable Naming

Use clear variable names in interpolations:

```json
{
  "welcome": "Hello, {username}!",
  "items_count": "You have {count} items"
}
```

### 3. Fallback Handling

Always provide English translations as fallback:

```tsx
// The system automatically falls back to English if Spanish translation is missing
const text = t("some.missing.key"); // Will show English version
```

### 4. Component Integration

Initialize translations early in component lifecycle:

```tsx
function MyComponent() {
  const { t } = useTranslation();

  // Use translations immediately - no need to wait for loading
  return <div>{t("content.title")}</div>;
}
```

## Current Implementation Status

### ✅ Completed

- Landing page fully translated
- Header navigation translated
- Language selector with flags
- Variable interpolation support
- Array translation support
- Footer copyright with date interpolation

### 🔄 In Progress

- Dashboard components
- Form validations
- Error messages

### 📋 Pending

- Settings page
- Profile pages
- Email templates
- API response messages

## Troubleshooting

### Missing Translations

If a translation key is missing, the system will:

1. Try to find it in the fallback language (English)
2. Return the key itself if not found in any language
3. Log a warning in development mode

### Language Not Switching

Check that:

1. The language files exist in `src/locales/[language]/`
2. The language code is added to `SUPPORTED_LANGUAGES`
3. Browser cache is cleared if testing locally

### TypeScript Errors

The translation functions are type-safe. If you get TypeScript errors:

1. Ensure the key exists in at least the English translation file
2. Check that variable names match between the translation and the function call
3. Verify that array translations use `tArray()` instead of `t()`

## Performance Considerations

- Translation files are loaded statically at build time
- Language switching is instant (no network requests)
- Uses React Context for efficient re-rendering
- Translations are cached in memory once loaded

## Security

- All translation values are escaped by React by default
- Variable interpolation is safe from XSS attacks
- No external API calls for translations (fully offline)

---

For questions or contributions to the i18n system, please refer to the main project documentation or create an issue in the repository.
