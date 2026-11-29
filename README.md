# Портфолио fraeer995-ux

Сайт: **https://fraeer995-ux.github.io/**

Портфолио разработчика цифровых продуктов: Telegram-боты и Mini Apps, сайты и CRM-системы, парсеры маркетплейсов. Все 6 кейсов можно открыть и протестировать прямо внутри страницы.

## Стек

- **Интерфейс:** React 19, TypeScript, Vite, Tailwind CSS 4
- **Моушен и графика:** GSAP (`ScrollTrigger`), Motion, Lenis, кастомный `WebGL2` (`GLSL`) фон
- **Данные и переводы:** [content/portfolio.json](content/portfolio.json) и [portfolio/src/data/i18n.ts](portfolio/src/data/i18n.ts) (`RU / EN`)
- **Демо-проекты:** папка `demos/` (6 живых интерактивных приложений)

## Как добавить или обновить проект

1. Откройте `content/portfolio.json` и добавьте объект в массив `projects`.
2. Обложку поместите в `assets/images/` (удобный формат: WebP, 16:10) и укажите путь в `image`.
3. При локальной разработке изменения подхватываются сразу; перед публикацией обновите сборку командой `npm run build`.

Поля проекта в `content/portfolio.json`:

| Поле | Назначение |
| --- | --- |
| `id` | Уникальный идентификатор (`car-detail`, `zapis` и т. д.) |
| `category` | `telegram`, `web` или `parsers` |
| `title` | Название проекта |
| `description.ru` / `description.en` | Описание проекта на русском и английском |
| `technologies` | Список технологий |
| `image` | Путь внутри `assets/` или HTTPS-ссылка |
| `tryIt` / `demoNote` | Подсказка по тестированию и примечание для живого окна |
| `links.demo` / `links.source` | Ссылки на демо и исходный код |

## Локальный запуск и проверка

Требуется Node.js 22+.

```sh
npm install
npm run dev      # http://127.0.0.1:5173/
npm run build    # проверка TypeScript + сборка в корень для GitHub Pages
npm run preview  # проверка готовой сборки на http://127.0.0.1:4173/
npm test         # автотесты данных, ссылок, настроек и переводов
```

## GitHub Pages

В **Settings -> Pages**:

- Source: **Deploy from a branch**
- Branch: **main**, папка **/(root)**

Файл `.nojekyll` остаётся в корне. Команда `npm run build` обновляет корневой `index.html` и бандл в `assets/bundle/`, не затрагивая `demos/`, `demo-src/`, `assets/images/` и `assets/fonts/`.
