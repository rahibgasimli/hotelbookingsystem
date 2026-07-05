# Hotel Booking System

Next.js 16, React 19 və shadcn/ui (Base UI Nova) ilə qurulmuş çox addımlı otel rezervasiya sihirbazı. İstifadəçi rezervasiya konfiqurasiyasını təyin edir, günlük otel və yemək seçimləri edir, xülasəyə baxır və rezervasiyaları lokal olaraq yadda saxlayır.

---

## Qurulum Təlimatları

### Tələblər

- **Node.js** >= 18 (LTS tövsiyə olunur)
- **npm** >= 9

### Quraşdırma

```bash
# Repozitoriyanı klonlayın
git clone <repo-url>
cd hotelbookingsystem

# Asılılıqları yükləyin
npm install

# Tərtibatçı serverini işə salın
npm run dev
```

Brauzerdə [http://localhost:3000](http://localhost:3000) ünvanını açın.

### İstehsalat üçün yığma

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

---

## Texnologiya Seçimləri və Əsaslandırmalar

| Texnologiya | Versiya | Əsaslandırma |
|---|---|---|
| **Next.js** | 16.2.10 | App Router, React Server Components və Turbopack ilə sürətli HMR. Layihə şablonu tərəfindən tələb olunur. |
| **React** | 19.2.4 | Ən son konkurrent xüsusiyyətlər, gözləmə vəziyyətləri üçün `useTransition`, mürəkkəb vəziyyət üçün `useReducer`. |
| **TypeScript** | ^5 | Bütün məlumat axınında tip təhlükəsizliyi (konfiq, günlər, yadda saxlanılan rezervasiyalar). |
| **@base-ui/react** | ^1.6.0 | shadcn/ui tərəfindən istifadə olunan başlıqsız, əlçatan UI primitivləri. Klaviatura naviqasiyası, ekran oxuyucu dəstəyi və tam stilizasiya nəzarəti. |
| **shadcn/ui** | ^4.13.0 | Tailwind CSS v4 temalı, kopyala-yapışdır komponent kitabxanası. Heç bir build vaxtı asılılığı yoxdur — komponentlər birbaşa kod bazasındadır. |
| **Tailwind CSS** | ^4 | `@theme` direktivləri və qaranlıq rejim üçün `@custom-variant` ilə utility-first CSS. |
| **tw-animate-css** | ^1.4.0 | `animate-in`, `fade-in`, `slide-in-from-*`, `zoom-in` utilitləri təmin edən Tailwind v4 animasiya plaqini. |
| **lucide-react** | ^1.23.0 | Chevron, checkmark, spinner, çap və zibil qutusu ikonları üçün yüngül ikon kitabxanası. |
| **class-variance-authority** | ^0.7.1 | Komponent variantlarını təyin etmək üçün CVA (düymə ölçüləri, badge stilləri). |
| **tailwind-merge + clsx** | — | Tailwind klasslarını konfliktsiz birləşdirmək üçün `cn()` utiliti. |

---

## Arxitektura Qərarları

### Vəziyyət İdarəetməsi — `useReducer`

Bütün rezervasiya vəziyyəti (konfiq, günlər, addım) `BookingWizard` daxilindəki tək `useReducer`-də saxlanılır. Əməliyyatlar (`SET_CONFIG`, `SET_STEP`, `UPDATE_DAY`, `LOAD_SAVED`) uşaq komponentlərdən callback proplar vasitəsilə göndərilir. Bu, prop-drilling-in qarşısını alır və vəziyyəti proqnozlaşdırıla bilən və test edilə bilən edir.

### Sihirbaz Axını (3 Addım)

```
Addım 1: Konfiq  ──►  Addım 2: Günlər  ──►  Addım 3: Xülasə
  (ConfigForm)        (DailyConfigTable)      (SummaryPanel)
```

- **1 → 2:** `SET_CONFIG` `startDate` və `numberOfDays`-dən `days[]` massivi yaradır. Yenidən konfiqurasiya zamanı, əgər təyinat ölkəsi və ya board tipi dəyişməyibsə, mövcud seçimlər qorunur.
- **2 → 3:** Hər gün üçün otel seçildiyini yoxlayır. HB board tipi nahar və şam yeməyinin eyni anda seçilməsini bloklayır.
- **3:** Hesablanmış qiymətlərlə oxunan xülasə. "Save Booking" düyməsi localStorage-a yazır.

### Məlumat Saxlama — localStorage

Yadda saxlanılan rezervasiyalar `saved-bookings` açarı altında localStorage-da saxlanılır. `lib/storage.ts` modulu SSR təhlükəsiz qoruyucularla (`typeof window === "undefined"`) `getSavedBookings`, `saveBooking` və `deleteBooking` funksiyalarını təmin edir.

### Komponent Quruluşu

```
app/page.tsx
└── BookingWizard (useReducer, vəziyyət sahibi)
    ├── ConfigForm (addım 1)
    ├── DailyConfigTable (addım 2)
    ├── SummaryPanel (addım 3, onSave callback)
    └── SavedBookings (aktiv addımın altında həmişə göstərilir)
```

### Validasiya

- **ConfigForm:** Kənara çıxma/göndərmə zamanı `aria-invalid` stilizasiyası və sətir içi xəta mesajları ilə müştəri tərəfli validasiya. Sahələr qarşılıqlı təsirdən sonra "toxunulmuş" qeyd olunur, göndərmə cəhdində hamısı toxunulmuş olur.
- **DailyConfigTable:** 3-cü addıma keçməzdən əvvəl otel seçimi tələb olunur. HB board tipi həm nahar, həm də şam seçiminin qarşısını alır.

### Stilizasiya və Animasiya

- **shadcn/ui base-nova** stili Tailwind v4 `@theme` CSS dəyişənləri ilə.
- **Animasiyalar:** `tw-animate-css` addım keçidlərində `fade-in`, `slide-in-from-bottom-4`, cədvəl sətirlərində ardıcıl gecikmə və kartlarda gecikmə təmin edir.
- **Qaranlıq rejim:** `@custom-variant dark` vasitəsilə `.dark` variantı.
- **Çap stilləri:** `@media print` qeyri-vacib UI elementlərini gizlədir; `print-area` çap zamanı yalnız yadda saxlanılan rezervasiyalar cədvəlinin görünməsini təmin edir.

### Məlumatlar

Statik məlumatlar (ölkələr, otellər, yeməklər) `lib/data.ts`-də yerləşir. Məlumat funksiyaları (`getHotelsByCountry`, `getMealById`) istehsalat tətbiqində API çağırışlarının əvəzləyicisidir — backend-ə keçid asanlıqla mümkündür.

---

## Məlum Məhdudiyyətlər və Gələcək Təkmilləşdirmələr

### Məhdudiyyətlər

- **API backend yoxdur:** Bütün məlumatlar (otellər, yeməklər, qiymətlər) statikdir. Real tətbiq REST və ya GraphQL API-dən məlumat çəkməlidir.
- **Autentifikasiya yoxdur:** Rezervasiyalar yalnız brauzerə lokaldır. Çox istifadəçili ssenarilər backend və istifadəçi sessiyaları tələb edir.
- **Tarix aralığı validasiyası yoxdur:** Başlanğıc tarixi sərbəst mətndir. Keçmiş tarixlər və ya minimum/maksimum qabaqcadan rezervasiya müddəti yoxlanılmır.
- **Valyuta sabit kodlanmışdır:** Qiymətlər USD (`$`) ilə göstərilir, yerli valyuta və ya valyuta seçicisi yoxdur.
- **Səhifələmə yoxdur:** Bütün yadda saxlanılan rezervasiyalar bir dəfəyə localStorage-dan yüklənir — böyük məlumat dəstləri üçün uyğun deyil.
- **`window.print()` PDF üçün:** "Export / Print" düyməsi brauzerin daxili çap dialoqundan istifadə edir; xüsusi server tərəfli PDF generasiyası yoxdur.

### Gələcək Təkmilləşdirmələr

- **Backend inteqrasiyası** — `lib/data.ts`-in API çağırışları ilə əvəz olunması (məs., Next.js Route Handlers və ya xarici xidmət).
- **Təqvim seçicisi** — Düz `<input type="date">` əvəzinə minimum/maksimum tarix məhdudiyyətləri olan təqvim komponenti.
- **Çoxvalyuta dəstəyi** — Valyuta seçicisi əlavə etmək və məzənnə API-si ilə qiymətləri çevirmək.
- **Rezervasiya redaktəsi** — Yadda saxlanılan rezervasiyanın konfiq və günlərini redaktə etməyə, sonra yenidən yadda saxlamağa imkan vermək.
- **Sürüklə-burax yemək/otel sıralaması** — Çox günlük yemək təyinatı üçün UX təkmilləşdirilməsi.
- **Vahid və E2E testləri** — Məntiq üçün Vitest (`calculations.ts`, `reducer`) və sihirbaz axını üçün Playwright.
- **Səhifələmə / virtual scroll** — 50+ qeyddən çox yadda saxlanılan rezervasiya siyahıları üçün.
- **i18n** — Form etiketləri, validasiya mesajları və xülasə üçün çoxdilli dəstək.
- **Server tərəfli PDF generasiyası** — Yüklənə bilən PDF fakturalar üçün `@react-pdf/renderer` və ya başlıqsız brauzer.
- **Analitika və xəta izləmə** — İstehsalat monitorinqi üçün Sentry və ya oxşar inteqrasiya.
