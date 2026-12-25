# Как собрать APK «Мортал Калбас»

# Готовый APK

Уже собран: \C:\\Users\\menz 2.0\\Desktop\\Мортал Калбас\\МорталКалбас.apk\ (\~6,9 МБ, package \
u.mortalkalbas.game\, minSdk 24 / Android 7+, landscape, без интернет-разрешений).
Пересобрать после правок игры: \powershell -ExecutionPolicy Bypass -File D:\\android-build\\apk-mk\\build-apk-mk.ps1\ (использует JDK 17 и Android build-tools 34 из \D:\\android-build\).


Игра — это обычная папка со статическими файлами (`index.html`, `game.js`, `data.js`, `style.css`, `assets/`).
Мобильное управление (крестовина + A/B/X/Y + кнопки «Победа» и «Подсечка 2») включается само на телефоне;
дополнительно его можно включить принудительно, добавив `?touch=1` к адресу.

> На компьютере, где делалась игра, нет Android SDK, JDK и Gradle — поэтому готовый APK здесь не собран.
> Ниже — два способа собрать его самому за несколько минут.

## Способ 1. Android Studio (рекомендуется, даёт нормальный APK)

1. Установи Android Studio (https://developer.android.com/studio) — вместе с ней придут JDK и Android SDK.
2. Создай новый проект: **New Project → Empty Views Activity** (Java), имя любое, Minimum SDK — 24 (Android 7.0).
3. Открой `MainActivity.java` (в `app/src/main/java/...`) и замени его содержимое на `apk-заготовка/MainActivity.java` из этой папки.
   В первой строке поправь `package` под свой проект (или оставь `ru.mortalkalbas.game` и укажи такой же `applicationId`/`namespace` в `build.gradle.kts`).
4. Скопируй **содержимое** папки `игра` (index.html, game.js, data.js, style.css, manifest.webmanifest, icon-*.png, assets/) в
   `app/src/main/assets/www/` (папку `assets` создай вручную в `app/src/main/`; папка `apk-заготовка` и `.bat` не нужны).
5. В `app/src/main/AndroidManifest.xml` можно вставить `android:screenOrientation="sensorLandscape"`,
   `android:configChanges="orientation|screenSize|keyboardHidden|screenLayout"` и тему `@android:style/Theme.Black.NoTitleBar.Fullscreen`
   у `<activity>` (см. `apk-заготовка/AndroidManifest.xml`) — чтобы не было титульной строки и всё было на весь экран.
6. **Build → Build Bundle(s) / APK(s) → Build APK(s)**. Готовый файл появится в
   `app/build/outputs/apk/debug/app-debug.apk` — перекинь его на телефон и установи (разреши установку из неизвестных источников).

Важно: на телефоне нужен современный системный **Android System WebView** (Chromium 80+, обновляется из Play Маркета) —
тогда прозрачные WebM-видео рисуются корректно.

## Способ 2. Быстро, без Android Studio

- **Website 2 APK Builder** (или аналоги: Web2APK, Cordova/Capacitor): укажи папку `игра` как источник, имя приложения,
  иконку (`icon-512.png`), разреши JavaScript и полноэкранный режим — и собери APK кнопкой.
- **Capacitor** (если есть Node.js): `npm init @capacitor/app`, скопировать папку `игра` в `www/`, `npx cap add android`, `npx cap sync`, затем собрать в Android Studio.

## Проверка без APK

- Перекинь папку `игра` на телефон и открой `index.html` в Chrome — кнопки появятся автоматически.
- Или открой игру в мобильном Chrome и выбери «Добавить на главный экран» — она установится как PWA-приложение
  (в папке есть `manifest.webmanifest` и иконки).

## Управление на телефоне

| Кнопка | Действие |
|---|---|
| Крестовина ← / → | ходьба |
| Крестовина ↑ | прыжок |
| Крестовина ↓ | шаг назад (уклонение) |
| A | хук |
| B | удар ногой (в прыжке — воздушный удар) |
| X | удар снизу / боковой |
| Y | подсечка (Андрей Спорт) или прыжок с ударом (Андрей Рубаха, Жорик Рубаха) |
| «Подсечка 2» | подсечка 2 (только Андрей Спорт) |
| «Победа» | таунт / победная поза |
