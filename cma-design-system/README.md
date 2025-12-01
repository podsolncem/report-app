# CMA Design System

Переиспользуемая дизайн-система с цветами, типографикой и стилями для React/Vite проектов.

## Установка

### Вариант 1: Копирование в проект

```bash
cp -r cma-design-system/ your-project/
```

### Вариант 2: Git submodule

```bash
git submodule add <repo-url> cma-design-system
```

### Вариант 3: npm пакет (если опубликовано)

```bash
npm install @cma/design-system
```

---

## Использование

### 1. Импорт CSS переменных

В вашем `main.tsx` или `index.tsx`:

```tsx
import './cma-design-system/css/variables.css';
import './cma-design-system/css/utilities.css';
```

### 2. Tailwind Preset

В `tailwind.config.js`:

```js
module.exports = {
  presets: [require('./cma-design-system/tailwind/preset')],
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // Ваши дополнительные настройки...
}
```

### 3. TypeScript токены

```tsx
import { colors, typography, spacing } from './cma-design-system/js/tokens';

// Использование
const primaryColor = colors.primary.hex; // "#4ade80"
const fontFamily = typography.fontFamily.sans; // "DM Sans, sans-serif"
```

---

## Структура файлов

```
cma-design-system/
├── tokens/
│   └── tokens.json        # Источник истины (JSON)
├── css/
│   ├── variables.css      # CSS переменные (light + dark)
│   └── utilities.css      # Утилиты (elevate system)
├── tailwind/
│   └── preset.js          # Tailwind CSS preset
├── js/
│   └── tokens.ts          # TypeScript константы
└── README.md
```

---

## Цветовая палитра

### Основные цвета

| Название | HSL | Hex | Применение |
|----------|-----|-----|------------|
| Primary | `146 62% 60%` | `#4ade80` | Основной (Emerald Green) |
| Secondary | `227 96% 63%` | `#5b7cfa` | Акцентный (Blue) |
| Destructive | `0 72% 51%` | `#dc2626` | Ошибки (Red) |

### Chart цвета

| Переменная | HSL | Применение |
|------------|-----|------------|
| `--chart-1` | `227 96% 63%` | Графики - синий |
| `--chart-2` | `146 62% 60%` | Графики - зелёный |
| `--chart-3` | `42 93% 56%` | Графики - жёлтый |
| `--chart-4` | `180 60% 50%` | Графики - бирюзовый |
| `--chart-5` | `300 60% 50%` | Графики - фиолетовый |

### Статусы

| Статус | Цвет |
|--------|------|
| Online | `#22c55e` (зелёный) |
| Away | `#f59e0b` (оранжевый) |
| Busy | `#ef4444` (красный) |
| Offline | `#9ca3af` (серый) |

---

## Типографика

### Шрифты

| Назначение | Шрифт |
|------------|-------|
| Sans | DM Sans, sans-serif |
| Mono | Menlo, monospace |
| Heading | DM Sans, sans-serif |

### Размеры

| Название | Размер |
|----------|--------|
| xs | 0.75rem (12px) |
| sm | 0.875rem (14px) |
| base | 1rem (16px) |
| lg | 1.125rem (18px) |
| xl | 1.25rem (20px) |
| 2xl | 1.5rem (24px) |
| 3xl | 1.875rem (30px) |
| 4xl | 2.25rem (36px) |

---

## Система Elevation

Утилиты для hover/active состояний:

```html
<!-- Лёгкое затемнение при наведении -->
<button class="hover-elevate">Button</button>

<!-- Сильное затемнение при наведении -->
<button class="hover-elevate-2">Button</button>

<!-- Переключаемое состояние -->
<div class="toggle-elevate data-[state=on]:toggle-elevated">
  Toggle
</div>
```

### Отключение эффектов

```html
<button class="hover-elevate no-default-hover-elevate">
  Custom hover
</button>
```

---

## Тёмная тема

Добавьте класс `dark` на `<html>` или `<body>`:

```html
<html class="dark">
  <!-- Автоматически применяются тёмные цвета -->
</html>
```

Или используйте `next-themes`:

```tsx
import { ThemeProvider } from 'next-themes';

<ThemeProvider attribute="class">
  <App />
</ThemeProvider>
```

---

## Подключение шрифта DM Sans

Добавьте в `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

## Зависимости для Tailwind preset

```bash
npm install tailwindcss-animate @tailwindcss/typography
```

---

## Лицензия

MIT
