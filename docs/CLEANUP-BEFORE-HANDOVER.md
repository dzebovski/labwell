# Прибирання перед фінальною збіркою і передачею клієнту

Клієнт залишив п'ять клінічних напрямків. Решту сторінок **приховано, а не видалено**: файли лежать у репозиторії,
сторінку можна повернути одним рядком. Коли клієнт затвердить сайт, усе з цього списку треба видалити.

Мітка в коді — `ПРИХОВАНО: видалити після затвердження сайту`. Знайти всі місця:

```bash
grep -rn "ПРИХОВАНО" content lib app components
```

## Як повернути одну сторінку

1. Видалити її рядок у [content/hidden.ts](../content/hidden.ts). Перезапустити `next dev`: переадресації читаються на старті.
2. Сторінка сама з'явиться в меню, на сторінці напряму й бренду, у пошуку, sitemap і llms.txt, а старі адреси,
   що вели на неї, знову вестимуть на неї.
3. Якщо її напрям був прихований повністю (гемостаз, молекулярна діагностика, автоматизація, онкологія тощо),
   він теж з'явиться в меню. Прибрати в нього `hidden: true` у [content/taxonomy.ts](../content/taxonomy.ts).
4. Прибрати мітку з першого рядка `.ts`-файлу сторінки та рядок із таблиці нижче.

Колишнє місце сторінки в меню записане коментарем у її `.ts`-файлі.

## Що видалити після затвердження

Для кожної сторінки: `.ts`-файл, його імпорт і рядок у [content/index.ts](../content/index.ts), папка з текстами, фото.
Запис у `content/hidden.ts` **перенести** в постійні переадресації ([lib/legacy-redirects.ts](../lib/legacy-redirects.ts), `replacedPages`),
щоб старі посилання з пошуковиків не давали 404.

### Товари (20)

| Сторінка | Файли | Фото в `public/products/` |
|---|---|---|
| MAGLUMI X (огляд) | `content/products/maglumi.ts`, `content/overviews/maglumi/` | — |
| MAGLUMI M Series | `content/products/maglumi-m-series.ts`, `content/groups/maglumi-m-series/` | `maglumi-600`, `maglumi-800`, `maglumi-2000-plus`, `maglumi-m2000` |
| MAGLUMI X10 | `content/products/maglumi-x10.ts`, `content/products/maglumi-x10/` | `maglumi-x10` |
| Biossays C10 | `content/products/biossays-c10.ts`, `content/products/biossays-c10/` | `biossays-c10` |
| Biossays E6 Plus | `content/products/biossays-e6-plus.ts`, `content/products/biossays-e6-plus/` | `biossays-e6-plus` |
| VARIANT II | `content/products/variant-ii.ts`, `content/products/variant-ii/` | `variant-ii` |
| VARIANT II TURBO | `content/products/variant-ii-turbo.ts`, `content/products/variant-ii-turbo/` | `variant-ii-turbo` |
| VARIANT nbs | `content/products/variant-nbs-newborn-screening-system.ts`, `content/products/variant-nbs-newborn-screening-system/` | — |
| IH-1000 | `content/products/ih-1000.ts`, `content/products/ih-1000/` | `ih-1000` |
| Hemolumi H6 | `content/products/hemolumi-h6.ts`, `content/products/hemolumi-h6/` | `hemolumi-h6` |
| Molecision MP | `content/products/molecision-mp.ts`, `content/groups/molecision-mp/` | `molecision-mp-32`, `molecision-mp-96` |
| Molecision R8 | `content/products/molecision-r8.ts`, `content/products/molecision-r8/` | `molecision-r8` |
| Molecision S6 | `content/products/molecision-s6.ts`, `content/products/molecision-s6/` | `molecision-s6` |
| SATLARS | `content/products/satlars.ts`, `content/groups/satlars/` | `satlars-t8`, `satlars-tca`, `satlars-mini-t8` |
| BioPlex 2200 | `content/products/bioplex-2200-system.ts`, `content/products/bioplex-2200-system/` | `bioplex-2200-system` |
| EVOLIS | `content/products/evolis-system.ts`, `content/products/evolis-system/` | `evolis-system` |
| Geenius | `content/products/geenius-system.ts`, `content/products/geenius-system/` | `geenius-system` |
| PhD lx | `content/products/phd-lx-system.ts`, `content/products/phd-lx-system/` | `phd-lx-system` |
| Живильні середовища | `content/products/culture-media.ts`, `content/groups/culture-media/` | `blood-agar-media` |
| Програмне забезпечення Bio-Rad | `content/products/bio-rad-software.ts`, `content/groups/bio-rad-software/` | `ih-com` (спершу перевірити, що фото не використовує сторінка Unity) |

### Клінічні сторінки (8)

`content/clinical/*.ts` і `content/clinical-pages/*/`: metabolic-panel, maglumi-thyroid-panel, oncopanel-maglumi-oncomarkers,
bioplex-2200-infection-panels, maglumi-infection-panel, systemic-autoimmune-tests, vasculitis, maglumi-cardiac-markers.
Разом із ними стають непотрібними:

- `components/clinical-page/`, `lib/clinical-content.ts` та його тест;
- маршрут `app/[locale]/clinical-directions/[directionSlug]/[slug]/`;
- `defineClinicalPage` у `content/define.ts`, `clinicalPages` у `content/index.ts`, вид `clinical` у `lib/catalog.ts`.

### Теми брендів (8)

`content/brand-pages/`: `bio-rad-autoimmunity.ts`, `bio-rad-diabetes.ts`, `bio-rad-immunohematology.ts`,
`bio-rad-quality-control-qc.ts`, `snibe-biossays-biochemistry.ts`, `snibe-maglumi-immunochemistry.ts`,
`snibe-satlars-automation.ts`, `snibe-molecision-molecular-diagnostics.ts`. Це редакторські чернетки без готових текстів:
перед поверненням такої сторінки їй потрібен власний вміст. Разом із ними стають непотрібними:

- маршрут `app/[locale]/brands/[brandSlug]/[topicSlug]/`;
- `components/patterns/content-detail-page.tsx` (запасний шаблон, живі сторінки його не використовують) і його стилі
  `contentDetail*`, `editorialNote*`, `detailSourceLink` у `components/labwell-ui.module.css`;
- поле `todoNote` у `content/define.ts`, `lib/catalog.ts` та у файлах `content/**/*.ts` (робочі нотатки, на сайті не показуються).

### Старі напрями й код

- `content/taxonomy.ts`: групи з `hidden: true` і розділ `variant` у напрямі «Діабет».
- Тексти старого каталогу `content/directions/`: `equipment`, `clia`, `hba1c`, `blood-group`, `qc-software`, `qc`, `software`
  (список `retiredDirectionIds` у `lib/site-content/schema-directions.ts`) та прихованих напрямів `hemostasis`, `molecular`,
  `automation`, `autoimmune-infectious`, `reagents`.
- Маршрути-заглушки `app/[locale]/products/page.tsx`, `app/[locale]/products/[slug]/[sectionSlug]/page.tsx`
  і `app/[locale]/brands/[brandSlug]/products/page.tsx`
  (адреси переадресовує `next.config.ts`).
- `components/direction-page/brand-filter.tsx`: фільтр за брендом більше не використовується.
- `content/hidden.ts` і перевірки `isHiddenPath` / `pointsToHidden`, коли список стане порожнім.
- `retiredListings` у `lib/legacy-redirects.ts` **залишити**: це старі адреси каталогу. Після затвердження зробити
  переадресації постійними (`permanent: true`).

## Не підтверджено: перевірити з LabWell перед передачею

Сюди додається все, що стоїть на сайті без підтвердження клієнта або джерела.

- **Biossays C8**: моделі немає в поточному меню продукції Snibe (сторінка виробника відкривається лише за прямою адресою
  <https://www.snibe.com/en/product/biochemistry_analyzer/84.html>). LabWell має підтвердити, що постачає її.
- **IH-Reader 24** і **Liquichek Diabetes Control** (12011343–45): на регіональному сайті Bio-Rad позначені як недоступні
  в регіоні (not available in your region). LabWell має підтвердити, що постачає їх.
- **Saxo ID-Reader II**: на сторінці Bio-Rad позначка «This product is being discontinued soon» (скоро знімають з виробництва).
  LabWell має підтвердити, що сторінка потрібна.
- **Назви центрифуги й інкубатора**: у Bio-Rad — ID-Centrifuge та ID-Incubator, у клієнта — IH-. На сайті написання Bio-Rad;
  LabWell має підтвердити.
- **Рамки «Потрібне фото: …»** на сайті тимчасові. Коли фото є, рамка зникає сама. Перед передачею перевірити, що їх не лишилось,
  і прибрати `components/patterns/photo-needed.tsx` (або сховати картинку, якщо фото так і немає).
- **Немає фото** (`public/products/{назва}/main.webp`): `d-10`, `ih-500-next-system`, `saxo-id-reader-ii`, `d-10-reagent-packs`,
  `external-quality-control`, а також фото категорій реагентів і програм Unity.
- **Зірочка `*` перед назвами тестів** у меню тестів Snibe: виробник так позначає частину позицій, пояснення на сайті немає.
  LabWell має сказати, що вона означає для України, або прибираємо.
- **Фото на картці «Імуногематологія»** на головній — центрифуга ID-Centrifuge L, бо фото IH-500 NEXT немає.
- Список `awaitingContent` у `content/hidden.ts` (сторінки, що чекають на тексти) порожній і має лишатися таким перед передачею.
