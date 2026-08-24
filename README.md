# 🚕 تاکسی ۱۳۳ بیرجند (Taxi 133 Birjand)

اپلیکیشن موبایلی سیستم تاکسی شهری با چهار نقش کاربری: **مسافر، راننده، اپراتور، مدیر**.

این نسخه **Local / Offline / Frontend Only** است — هیچ Backend یا Server واقعی وجود ندارد؛
تمام داده‌ها به‌صورت Mock ساخته می‌شوند و در `localStorage` مرورگر ذخیره می‌مانند.

<p align="center">
  <img alt="stack" src="https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white">
  <img alt="stack" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="stack" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="stack" src="https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="stack" src="https://img.shields.io/badge/Zustand-state-orange">
  <img alt="license" src="https://img.shields.io/badge/license-MIT-green">
</p>

---

## ✨ ویژگی‌ها

- ✅ چهار پنل کامل: مسافر · راننده · اپراتور · مدیر
- ✅ درخواست تاکسی آنلاین (مبدا → مقصد → خلاصه سفر → تأیید) + درخواست تلفنی
- ✅ سیستم صف FIFO رانندگان به‌ازای هر ایستگاه (join / leave / reject / complete)
- ✅ چرخه‌ی کامل سفر: در انتظار → پیدا شدن راننده → در مسیر → رسیدن → شروع → پایان
- ✅ نقشه‌ی Mock تعاملی (ایستگاه‌ها و خودروها)
- ✅ داشبورد مدیریتی با KPI و نمودار (Recharts)
- ✅ مدیریت کامل رانندگان / خودروها / ایستگاه‌ها (CRUD)
- ✅ گزارش‌گیری سفر / راننده / ایستگاه
- ✅ اعلان‌های داخلی، Toast، حالت خالی/خطا/بارگذاری
- ✅ راست‌به‌چپ (RTL) کامل، فونت وزیرمتن، حالت تیره
- ✅ Persist خودکار در LocalStorage — با رفرش صفحه داده از بین نمی‌رود

## 🖥️ اجرا

```bash
npm install
npm run dev
```

سپس آدرس نمایش‌داده‌شده (پیش‌فرض `http://localhost:5173`) را باز کنید.

برای دسترسی از روی موبایل (در همان شبکه‌ی وای‌فای):

```bash
npm run dev -- --host
```

و آدرس `Network` که در ترمینال چاپ می‌شود را در مرورگر گوشی باز کنید.

### Build نهایی

```bash
npm run build
npm run preview
```

## 🛠️ استک فنی

| بخش | تکنولوژی |
|---|---|
| فریمورک | React 18 + TypeScript |
| باندلر | Vite 5 |
| مسیریابی | React Router (HashRouter) |
| مدیریت State | Zustand |
| استایل | Tailwind CSS |
| آیکون‌ها | lucide-react |
| نمودارها | Recharts |
| ذخیره‌سازی | LocalStorage |
| بسته‌بندی موبایل (اختیاری) | Capacitor (برای گرفتن APK اندروید) |

## 📁 معماری پروژه

```text
src/
├── components/     رابط کاربری قابل استفاده مجدد (ui, common, navigation, charts)
├── data/           تولید داده‌های Mock اولیه (seed)
├── features/       صفحات هر نقش: passenger / driver / operator / admin
├── hooks/          هوک‌های سفارشی (انتخاب مسافر/راننده جاری)
├── layouts/        RoleLayout مشترک (Header + Sidebar دسکتاپ + BottomNav موبایل)
├── pages/          Splash و RoleSelection
├── routes/         تعریف مسیرهای React Router
├── services/       تمام منطق Business (driver, vehicle, station, queue, trip,
│                   request, passenger, report, notification, price, map, storage)
├── store/          useAppStore.ts — Zustand، رابط بین UI و Serviceها + persistence
├── types/          تعریف‌های TypeScript مشترک
└── utils/          فرمت‌دهی اعداد/تاریخ فارسی، محاسبه فاصله/زمان
```

**قانون معماری:** منطق تجاری هیچ‌جا مستقیم داخل کامپوننت‌های UI نوشته نشده؛ همه‌چیز از
طریق `services/*` انجام می‌شود و Store فقط رابط بین UI و Serviceهاست. جایگزینی آینده‌ی
LocalStorage با یک API واقعی فقط به تغییر `services/storageService.ts` و متدهای هر
Service نیاز دارد — نه بازنویسی UI.

### 🔁 صف رانندگان (Queue System)

`services/queueService.ts` صف FIFO هر ایستگاه را پیاده‌سازی می‌کند: راننده‌ای که سفر
می‌گیرد از صف خارج می‌شود، پس از پایان سفر به **انتهای صف همان ایستگاه** برمی‌گردد، و در
صورت رد کردن یک درخواست هم به انتهای صف منتقل شده و درخواست به نفر بعدی می‌رسد.

### 🗺️ نقشه Mock

`components/common/MockMap.tsx` + `services/mapService.ts` یک نقشه‌ی سبک SVG/HTML است.
تمام منطق تبدیل مختصات جغرافیایی به پیکسل در `mapService` متمرکز است، بنابراین اتصال
بعدی به Google Maps / Mapbox / OpenStreetMap فقط با جایگزینی همین دو فایل ممکن می‌شود.

## 🌱 داده‌های نمونه

با اولین اجرا، ۵ ایستگاه، ۱۵ راننده، ۱۵ خودرو، ۱۰ مسافر، ۲۰ سفر تاریخی و ۱۰ درخواست
به‌صورت خودکار در `localStorage` ساخته می‌شوند (کلیدها با پیشوند `taxi133_`). برای
بازنشانی کامل داده‌ها به «تنظیمات ← بازنشانی اطلاعات» در پنل مدیر مراجعه کنید.

## 📱 ساخت فایل APK اندروید (اختیاری)

پیکربندی [Capacitor](https://capacitorjs.com) از قبل در پروژه آماده است:

```bash
npm install
npm run cap:add:android
npm run cap:sync
npm run cap:open:android
```

سپس در Android Studio: `Build → Build Bundle(s)/APK(s) → Build APK(s)`
(نیازمند نصب Android Studio / Android SDK روی سیستم شماست.)

## 🚧 نکات

- زبان رابط کاربری فارسی و جهت آن RTL است.
- اعداد در تمام UI به‌صورت فارسی نمایش داده می‌شوند.
- این نسخه هیچ Backend، API واقعی، GPS واقعی، پرداخت، SMS/OTP یا WebSocket ندارد —
  طبق مشخصات پروژه همه‌چیز Local و Mock است، اما معماری برای افزودن این موارد در آینده
  آماده شده است.

## 📄 لایسنس

حق انتشار برای کاظم دلسوز محفوظ است
تلفن تماس 09157930774
جهت دریافت نسخه کامل تماس بگیرید"# taxi133-birjand" 
