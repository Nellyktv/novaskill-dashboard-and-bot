# Правила кода

Правила для всех, кто пишет код в этом репозитории: людей и ИИ-агентов (Codex, Claude Code, Cursor). Обязательны для каждого файла проекта. Если правило мешает задаче, не нарушай его молча: объясни отступление в описании изменения.

Принципы: **DRY, KISS, SOLID**. У каждой вещи одно место, одно имя и одна ответственность. Открыв проект, человек сразу понимает, где лежит экран, и может проследить действие от кнопки до данных.

---

## 1. Где что лежит

### Веб (`apps/web/src`)

```
main.tsx                    запуск
App.tsx                     корень: подключает страницу и общие обёртки
features/<функция>/         одна функция продукта целиком
  <Имя>Page.tsx               экран
  <Имя>Page.constants.ts      списки и настройки, из которых строится экран
  <Имя>Page.module.css        стили экрана
  components/                 компоненты только этой функции
    <Компонент>.tsx
    <Компонент>.module.css
  hooks/                      хуки только этой функции
shared/
  components/<Имя>/           элементы интерфейса, нужные двум и более функциям
  hooks/                      общие хуки
  utils/                      чистые функции без React и без сети (расчёты, форматирование)
  types/                      общие типы
  data/                       исходные данные (если нет сервера)
  i18n/ru.json, t.ts          все тексты интерфейса
store/<Имя>Store.ts         хранилища Zustand → use<Имя>Store (только если состояние делят две функции и более)
styles/                     переменные и глобальные стили
```

- Компонент нужен одной функции, значит лежит в её `components/`. Нужен двум и более, значит переезжает в `shared/components/<Имя>/`.
- С хуками так же: `features/<функция>/hooks/` или `shared/hooks/`.
- Состояние одной функции живёт в её хуке (`features/<функция>/hooks/use<Тема>.ts`). Хранилище в `store/` заводится только тогда, когда состояние нужно двум функциям и более.
- Данные идут в одну сторону: `Page → hooks/store → shared/utils (расчёт) → shared/data`. Компонент не считает бизнес-цифры сам, он берёт готовое значение из хука или хранилища.
- В хранилище только состояние и действия, без расчётов и запросов.
- В `localStorage` разрешено сохранять только явный выбор темы (`light` или `dark`) под ключом `novaskill.theme`.

### Сервер и бот (`apps/bot/src`)

```
index.ts                     запуск: читает env, собирает сервер, подключает маршруты
env.ts                       чтение и проверка переменных окружения (zod), больше нигде process.env
routes/index.ts              registerRoutes подключает все маршруты и возвращает путь вебхука
routes/<тема>Router.ts       адреса и схема запроса → контроллер или обработчик
middleware/                  проверки до и вокруг обработчика: ошибки (errorHandler), доступ и секреты
                             (verify<Что>), частота запросов (rateLimit). Роутер подключает, а не реализует их
controllers/<Тема>Controller.ts  разбор запроса и ответ, без правил продукта
handlers/<тема>Handler.ts    обработчики команд и сообщений бота (тонкие, как контроллеры)
service/<тема>-service.ts    правила продукта
integrations/<сервис>.ts     внешние API (Telegram, Google Sheets): только вызовы, без правил
schemas/                     zod-схемы
types/                       типы, общие для нескольких файлов
errors/ApiError.ts           класс ошибки
texts/ru.ts                  тексты ответов бота
utils/                       чистые функции
```

Цепочка вызова идёт всегда в одну сторону, и каждый слой знает только соседний:

```
route → middleware → handler/controller → service → integration
```

- Сервис бросает `ApiError`. Только `middleware/errorHandler.ts` обрабатывает и логирует ошибки. В `index.ts` и роутерах нет своих `try/catch` и `setErrorHandler`.
- У `ApiError` поле `status` хранит HTTP-статус, а `message` — машинный код из `ERROR_CODES`. Статические методы принимают код и задают статус — `badRequest` (400), `unauthorized` (401), `internal` (500), `unavailable` (503).
- Общие типы лежат в `types/`. Тип для одного файла остаётся в этом файле.
- Маршруты собираются в `routes/index.ts`. При запуске сервера они подключаются одним вызовом `registerRoutes`.

Обработчик не обращается к Google напрямую. Сервис не знает про `ctx` grammY: он получает простые значения и возвращает результат.

---

## 2. Как написан файл

### Компонент

```tsx
interface Props {
  period: PeriodKey;
  onChange: (next: PeriodKey) => void;
}

export const PeriodSwitch = ({ period, onChange }: Props) => {
  const handleSelect = (next: PeriodKey) => {
    onChange(next);
  };

  return (
    <div className={styles.switch} role="radiogroup" aria-label={t('period.label')}>
      {PERIOD_OPTIONS.map((option) => (
        <button
          key={option.key}
          role="radio"
          aria-checked={option.key === period}
          className={option.key === period ? styles.active : styles.option}
          onClick={() => handleSelect(option.key)}
        >
          {t(option.labelKey)}
        </button>
      ))}
    </div>
  );
};
```

| Что | Правило |
| --- | --- |
| Экспорт | именованный, `export const Имя = (…) => { … };`, без `export default` и без `function` |
| Пропсы | `interface Props` в файле компонента, второй компонент в файле получает `<Имя>Props`, составной тип пишется как `type Props = A & { … }` |
| Значения по умолчанию | в деструктуризации: `({ compact = false }: Props)` |
| Обработчики | внутри компонента `handleX`, в пропсах `onX`; в JSX передаётся `handleX`, а не длинная стрелка |
| Состояние | из хука функции: `const { period, setPeriod } = useReportScenario();`, из хранилища точечным селектором: `useXStore((s) => s.x)` |
| Производные значения | отдельными константами в начале тела: `const isActive = …;` |
| Размер | один компонент решает одну задачу; файл больше ~250 строк или с несколькими смысловыми блоками делится на дочерние компоненты в `components/` |
| Доступность | у переключателей `role` и `aria-checked`/`aria-pressed`, у слайдера `aria-valuetext`, у модалки фокус и закрытие по `Esc` |

### Повторяющаяся разметка строится из данных

Кнопки выбора, карточки KPI, этапы воронки и пункты списка описываются массивом в `<Имя>Page.constants.ts`, а компонент проходит по нему через `.map()`. Чтобы добавить пункт, достаточно новой строки в данных, разметку трогать не нужно.

```ts
// features/report/ReportPage.constants.ts
export const PERIOD_OPTIONS: PeriodOption[] = [
  { key: 'june', labelKey: 'period.june' },
  { key: 'july', labelKey: 'period.july' },
  { key: 'august', labelKey: 'period.august' },
];
```

В списке лежит ключ текста (`labelKey`), а сам текст хранится в `shared/i18n/ru.json`.

### Константы и числа

- Константы пишутся `UPPER_SNAKE_CASE`: `USEFUL_HOURS_PER_SHIFT = 7`, `RESERVE_RATIO = 0.2`.
- Чисел без имени нет. Любое число из задания лежит в данных или в именованной константе.
- Типы-объединения для ключей: `type PeriodKey = 'june' | 'july' | 'august';`.

### Функции

- Пишутся стрелочными, маленькими и решают одну задачу: `export const calcBaseStaff = (perShift: number) => …`.
- Расчёты чистые и лежат в `shared/utils/` отдельно от React. Их покрывают тесты.
- Ранний выход вместо вложенных `if`.
- Имена говорят о результате: `getX`, `calcX`, `isX`, `toX`, `formatX`. Запросы и запись называются `getX`, `saveX`, `deleteX`.

### Хуки и хранилища

- Хук называется `use<Тема>` и возвращает объект с понятными полями: значения и действия.

```ts
export const useReportScenario = () => {
  const [period, setPeriod] = useState<PeriodKey>(DEFAULT_PERIOD);
  const [managersPerShift, setManagersPerShift] = useState(DEFAULT_MANAGERS_PER_SHIFT);

  return { period, setPeriod, managersPerShift, setManagersPerShift };
};
```

- Хранилище (когда оно нужно) отвечает за одну тему, в нём только состояние и действия:

```ts
interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: DEFAULT_THEME,
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
```

### Серверный слой

```ts
// routes/webhookRouter.ts — только адрес и подключение
// handlers/emailHandler.ts — разбирает ctx, зовёт сервис, отвечает текстом из texts/ru.ts
// service/email-service.ts
export const saveEmail = async ({ email, username }: SaveEmailInput): Promise<SaveEmailResult> => { … };
// integrations/googleSheets.ts
export const appendRow = async (row: SheetRow) => { … };
```

- Ошибки бросаются через `ApiError` и ловятся в одном месте.
- Тексты ответов не пишутся внутри обработчиков.

### Тексты

- Все тексты интерфейса лежат в `shared/i18n/ru.json`, тексты бота в `texts/ru.ts`. Внутри компонентов текстов нет.
- Одна фраза хранится в одном месте, копий нет.

### Только TypeScript

- Весь код проекта пишется на TypeScript: фронт (`.tsx`, `.ts`), бэкенд и бот (`.ts`), тесты (`.test.ts`, `.test.tsx`), скрипты и конфиги инструментов (`vite.config.ts`, `eslint.config.ts` и т. п.).
- Файлы `.js`, `.mjs`, `.cjs` и `.jsx` руками не пишутся. JavaScript есть только в результате сборки (`dist/`), он не правится и не коммитится.
- Во всём проекте, включая сайт, бота, тесты и конфиги, относительные импорты указывают на реальный файл с расширением `.ts` или `.tsx`. Например, `import { x } from './x.ts'` и `import { App } from './App.tsx'`. Это касается и динамических импортов. ESLint проверяет правило при запуске `pnpm lint`.
- На сайте модули из `src/shared` импортируются через алиас `@shared/...` с тем же расширением файла: `import { t } from '@shared/i18n/t.ts'`. Внутри одной функции и внутри `shared` остаются короткие относительные пути. Алиас задан в `apps/web/tsconfig.json` и `apps/web/vite.config.ts`. В боте вложенность небольшая, поэтому алиасов нет.
- У CSS, JSON и шрифтов сохраняется расширение файла. На импорты пакетов правило не распространяется. При сборке бота компилятор сам заменяет `.ts` на `.js`.
- Если инструмент не умеет читать конфиг на TS, это отступление объясняется в описании изменения с причиной.

### Типы

- Строгий TypeScript, без `any` и без `as` без необходимости.
- Схемы входных данных пишутся на zod, а тип выводится из схемы: `type X = z.infer<typeof xSchema>`.

### Оформление кода

- Не сжимай код в одну строку и не жертвуй читаемостью ради краткости.
- Порядок импортов: внешние библиотеки, пустая строка, свои модули, пустая строка, стили.
- Prettier: одинарные кавычки, точка с запятой, ширина 100, отступ 2.
- Короткие комментарии на русском, только там, где без них неясно, зачем это сделано.

---

## 3. Перед «Готово»

1. Файл лежит там, где его будут искать по §1.
2. Путь от кнопки до данных проходит по слоям, компонент сам не считает и не ходит в сеть.
3. Файл написан по §2, повторяющаяся разметка строится из данных.
4. Нет дублей текста, стилей и функций, нет чисел без имени.
5. Типы, линтер, тесты и сборка проходят.
