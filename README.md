# Ashkan Cinema — Phase 1

اپلیکیشن موبایل سینمایی با React Native، Expo و TypeScript.

## پیش‌نیازها
- Node.js نسخه 22.13 یا بالاتر
- npm
- Expo Go روی موبایل یا Android Studio برای شبیه‌ساز Android

## نصب و اجرا
```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start --clear
```
برای اجرای Android:
```bash
npx expo start --android
```
برای iOS (روی macOS):
```bash
npx expo start --ios
```

## امکانات نسخه اول
- داشبورد سینمایی با بنر ویژه
- فهرست فیلم‌های نمونه و پوسترها
- جستجوی محلی عنوان و ژانر
- صفحه جزئیات فیلم
- لیست تماشا با Zustand
- پروفایل اولیه
- رابط فارسی با تم تاریک و رنگ طلایی

## ساختار پروژه
`src/components` کامپوننت‌ها | `src/data` داده نمونه | `src/screens` صفحات | `src/store` وضعیت برنامه | `src/theme` توکن‌های طراحی | `src/types` مدل‌ها

## محدودیت‌های این مرحله
پخش واقعی، حساب کاربری، API و دیتابیس هنوز پیاده‌سازی نشده‌اند. تصاویر نمونه از TMDB بارگیری می‌شوند؛ برای انتشار تجاری باید شرایط و مجوز تصاویر بررسی شود.


## به‌روزرسانی سازگاری Expo Go
این نسخه برای Expo SDK 57 تنظیم شده است. پس از استخراج ZIP، در پوشه پروژه اجرا کنید:
```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start --clear
```


## پایداری تصاویر
اگر میزبان تصاویر خارجی (TMDB) در شبکه شما در دسترس نباشد، پوسترها و بنرها اکنون به‌جای کادر خالی، با طرح گرافیکی جایگزین و عنوان فیلم نمایش داده می‌شوند. برای نمایش پوسترهای اصلی باید آدرس‌های تصویری از یک میزبان قابل‌دسترسی یا فایل‌های محلی پروژه فراهم شوند.


## پوسترهای محلی (مرحله تصاویر سینمایی)
چهار تصویر هنری اختصاصی به‌صورت JPEG داخل `assets/movies` قرار گرفته‌اند و با `require()` ثابت در برنامه بسته‌بندی می‌شوند. نمایش این تصاویر به اینترنت یا دامنه TMDB وابسته نیست. این آثار، تصویرسازی‌های اختصاصی و غیررسمی هستند و پوستر رسمی فیلم‌ها محسوب نمی‌شوند.


## مرحله سوم: صفحه جزئیات سینمایی
- صفحه جزئیات با بنر محلی و پوستر
- امتیاز، رده‌بندی سنی و برچسب ژانرها
- فهرست بازیگران و نقش‌ها
- اطلاعات کارگردان و عوامل تولید
- پیشنهاد آثار مرتبط
- افزودن/حذف از لیست تماشا
- دکمه تریلر به‌صورت غیرفعال/اطلاع‌رسانی تا زمان اتصال منبع مجاز


## مرحله چهارم: جستجو و کشف فیلم
- جستجو در عنوان، ژانر، سال و خلاصه داستان
- فیلتر ژانر و بازه سال انتشار
- مرتب‌سازی بر اساس امتیاز، جدیدترین، قدیمی‌ترین و الفبا
- جستجوهای اخیر در طول اجرای برنامه
- پاک‌سازی تاریخچه و بازنشانی فیلترها
- حالت خالی با پیشنهاد اصلاح جستجو


## مرحله پنجم: حساب نمایشی و داده‌های ماندگار
- ذخیره دائمی علاقه‌مندی‌ها با AsyncStorage و Zustand persist
- تاریخچه فیلم‌های بازشده و بخش ادامه تماشا در خانه
- ثبت وضعیت تماشا شده
- پروفایل محلی و ویرایش نام/ایمیل
- تنظیم ترجیح زبان و اعلان‌ها به‌صورت محلی
- توجه: ساخت حساب فعلی نمایشی و فقط روی دستگاه است؛ ورود امن، رمزنگاری/هش رمز و همگام‌سازی چنددستگاهی نیازمند بک‌اند و سرویس احراز هویت واقعی است. تنظیم زبان فعلاً ترجیح کاربر را ذخیره می‌کند و ترجمه کامل رابط در مرحله جداگانه پیاده می‌شود. ادامه تماشا فعلاً تاریخچه و وضعیت نمونه دارد، چون پلیر واقعی هنوز وجود ندارد.


## مرحله ششم: پلیر آزمایشی
- پلیر مبتنی بر `expo-video` با کنترل پخش/توقف، پرش ۱۰ ثانیه‌ای، بی‌صدا و سرعت پخش
- نمایش زمان فعلی و مدت ویدئو
- ذخیره موقعیت و درصد پیشرفت در تاریخچه محلی
- پشتیبانی از تمام‌صفحه و Picture-in-Picture از طریق VideoView
- نصب وابستگی سازگار با SDK پروژه: `npx expo install expo-video`
- کلیپ فعلی صرفاً نمونه عمومی برای تست پلیر است و فیلم واقعی نیست. برای انتشار باید استریم و زیرنویس مجاز هر عنوان پیکربندی شود.


## مرحله هفتم: کاتالوگ فیلم و سریال
- تب اختصاصی سریال‌ها و صفحه جزئیات سریال
- مدل داده فصل و قسمت با اطلاعات مدت و خلاصه
- انتخاب فصل و مرور قسمت‌ها
- مدل منابع استریم هر قسمت با کیفیت‌های 480p/720p/1080p و MP4/HLS
- مدل زیرنویس فارسی و انگلیسی (VTT/SRT) و نمایش متادیتای ترک‌ها
- پلیر اکنون می‌تواند URL منبع و کیفیت ثبت‌شده برای قسمت را دریافت کند؛ در نبود منبع، کلیپ نمونه قبلی را نشان می‌دهد.
- داده‌های فعلی سریال‌ها نمونه‌اند و URL استریم/زیرنویس ندارند. برای پخش واقعی، فقط منابع مجاز خودتان را در `src/data/series.ts` وارد کنید.
- وابستگی `expo-video` در `package.json` درج شده؛ برای تطبیق دقیق نسخه با SDK اجرا کنید: `npx expo install expo-video`.


## مرحله دهم: احراز هویت سروری و API
- بک‌اند مستقل Express در پوشه `server`
- ثبت‌نام و ورود واقعی با ایمیل و رمز عبور
- هش رمز عبور با bcrypt و صدور JWT
- بازیابی نشست با SecureStore در اپلیکیشن
- ویرایش نام پروفایل از طریق API
- نقش‌های user/editor/admin و مسیرهای مدیریت کاربران با کنترل دسترسی سمت سرور
- محدودسازی درخواست‌های ورود/ثبت‌نام و اعتبارسنجی ورودی‌ها
- دیتابیس JSON محلی فقط برای توسعه اولیه است؛ پیش از انتشار عمومی باید به PostgreSQL مهاجرت شود.
- برای اتصال MEmu، IP رایانه را در `src/config/api.ts` قرار بده؛ جزئیات در `server/README.md`.


## مرحله یازدهم: نظرات و امتیازدهی
- نمایش میانگین امتیاز و تعداد نظرات هر فیلم/سریال
- ثبت نظر و امتیاز ۱ تا ۱۰ برای کاربران واردشده
- یک نظر برای هر کاربر و هر اثر؛ ویرایش و حذف نظر شخصی
- اعتبارسنجی و کنترل مالکیت در سرور
- مسیرهای مدیریت فهرست نظرات و حذف مدیریتی
- نظرات در دیتابیس JSON سرور ذخیره می‌شوند؛ برای تولید و چندنمونه‌ای باید مهاجرت PostgreSQL و کنترل‌های عملیاتی انجام شود.


## مرحله دوازدهم: جامعه سینمایی
- فهرست و جستجوی کاربران واردشده
- دنبال‌کردن و لغو دنبال‌کردن کاربران
- پروفایل عمومی با شمارنده دنبال‌کنندگان/دنبال‌شوندگان و فعالیت‌ها
- خوراک فعالیت کاربران دنبال‌شده بر اساس نقدهای ثبت‌شده
- اعلان‌های درون‌برنامه‌ای برای دنبال‌کردن، پسندیدن و پاسخ به نقد
- مسدودسازی کاربر و ثبت گزارش تخلف
- APIهای لایک و پاسخ نقدها
- توجه: در این نسخه اعلان‌ها داخل برنامه و هنگام بازخوانی صفحه دریافت می‌شوند؛ Push Notification سیستم‌عامل، ابزار مدیریت گزارش‌ها در UI مدیر و رابط کامل لایک/پاسخ در کارت نقدها در مراحل بعدی تکمیل می‌شوند.


## مرحله سیزدهم: پیام‌رسان خصوصی
- ایجاد گفتگوی یک‌به‌یک از پروفایل عمومی یا فهرست جامعه
- فهرست گفتگوها با آخرین پیام و شمارنده خوانده‌نشده
- ارسال پیام متنی تا ۲۰۰۰ نویسه
- دریافت دوره‌ای پیام‌ها در زمان بازبودن گفتگو (polling)
- رسید ارسال/خوانده‌شدن پیام
- اعلان درون‌برنامه‌ای پیام جدید
- کنترل مسدودسازی سمت سرور
- این نسخه چت متنی است؛ ارسال تصویر/فایل، WebSocket بلادرنگ و Push Notification در مراحل بعدی قابل افزودن‌اند.


## مرحله چهاردهم: ارتباط بلادرنگ
- اتصال WebSocket احراز هویت‌شده با JWT
- دریافت پیام جدید در لحظه برای گیرنده
- دریافت رسید خوانده‌شدن پیام‌ها برای فرستنده
- حفظ REST polling به‌عنوان fallback هنگام قطع WebSocket
- این مرحله هنوز آپلود رسانه، پیام صوتی، گروه و Push Notification سیستم‌عامل را اضافه نمی‌کند.


## Phase 15 — Cinema-first navigation and personalized discovery

- Replaced social/community and private-message destinations in the main navigation with a dedicated **For You** discovery tab.
- Added persistent genre preferences using AsyncStorage and Zustand.
- Added a local recommendation ranking based on selected genres, catalog rating, release year, and watch history.
- Fully watched titles are deprioritized from the recommendation feed; watchlisted titles receive a small diversity penalty.
- Kept movie, series, watchlist, playback, and catalog-management flows as the core product.
- Social/community and messaging screens are no longer reachable from the main navigation. Their legacy source files are retained for safe removal/migration in a later cleanup.

The recommendation engine is currently local and catalog-based; it does not claim to use an online AI model or external movie database.


## Phase 16 — Cinema people and production-aware search

- Expanded movie search beyond title and synopsis to include director, cast names, character roles, crew credits, production country, original language, age rating, and tags.
- Updated search copy so users know they can search by actor, director, or production credit.
- Added contextual guidance on movie detail pages to discover other titles by searching cast and crew names.
- Search remains grounded in the metadata already present in the local catalog; no external database or unverified credits are fabricated.


## Phase 17 — Extended film credits, production and awards

- Expanded the structured movie metadata model with release date, runtime in minutes, writers, production companies, and award records.
- Added dedicated sections to movie details for writers, production companies, and award nominations/wins.
- Award records distinguish wins from nominations and show the award event and category.
- Populated the existing four sample titles with curated metadata. This remains a small local sample catalog, not a live or exhaustive film database; verify/update records before production use.


## Phase 18 — Live movie discovery with TMDB

- Added a backend-only TMDB integration. Credentials remain in `server/.env` and are not embedded in the mobile app.
- Added rate-limited API proxy endpoints for movie search and full movie details.
- Search now displays online movie matches alongside the locally curated catalog.
- Remote movie details include available synopsis, artwork, release date, runtime, rating, genres, director, cast, selected crew, production companies and an official YouTube trailer link.
- Added graceful handling for missing credentials and provider/network errors. Local catalog browsing continues to work without TMDB.
- This feature retrieves metadata and artwork only; it does not provide film streams.
"# ashkan-cinema" 
