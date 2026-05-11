# Sports Overlap Finder — Android Build Instructions
======================================================

## Requirements
- Android Studio Hedgehog (2023.1.1) or newer — https://developer.android.com/studio
- Android SDK 34 (auto-installed by Android Studio)
- Java 8+ (bundled with Android Studio)

## Build Steps

### Option A — Android Studio (recommended, easiest)
1. Extract this ZIP
2. Open Android Studio → File → Open → select the `SportsOverlapAndroid` folder
3. Wait for Gradle sync to finish (first time downloads ~500MB of dependencies)
4. Click **Run ▶** to run on an emulator, OR:
5. To build an APK: Build → Build Bundle(s) / APK(s) → Build APK(s)
6. Find your APK at: `app/build/outputs/apk/debug/app-debug.apk`

### Option B — Command line
```bash
cd SportsOverlapAndroid
# Mac/Linux:
./gradlew assembleDebug
# Windows:
gradlew.bat assembleDebug
```
APK will be at: `app/build/outputs/apk/debug/app-debug.apk`

### Install on your phone
```bash
# Connect phone via USB with Developer Options + USB Debugging enabled
adb install app/build/outputs/apk/debug/app-debug.apk
```
Or just copy the APK to your phone and open it (allow "Install from unknown sources" in settings).

## First Launch
1. App opens to an API key entry screen
2. Paste your Anthropic API key (get one free at console.anthropic.com)
3. Tap **Save Key & Continue**
4. Key is stored in Android's secure SharedPreferences

## Architecture
- Native Android app (Kotlin + WebView)
- UI is HTML/CSS/JS loaded from assets (no internet needed for the UI)
- API calls go through a `JavascriptInterface` bridge to native Kotlin HTTP (OkHttp)
- This avoids all CORS issues — calls go directly from the device to api.anthropic.com

## Project Structure
```
SportsOverlapAndroid/
├── app/
│   ├── src/main/
│   │   ├── java/com/sportsoverlap/finder/
│   │   │   └── MainActivity.kt     ← WebView + native API bridge
│   │   ├── assets/
│   │   │   └── index.html          ← Full app UI
│   │   ├── res/
│   │   │   ├── layout/activity_main.xml
│   │   │   ├── values/themes.xml
│   │   │   └── mipmap-*/           ← App icons
│   │   └── AndroidManifest.xml
│   └── build.gradle
├── build.gradle
└── settings.gradle
```

## Troubleshooting
| Issue | Fix |
|-------|-----|
| Gradle sync fails | File → Invalidate Caches → Restart |
| SDK not found | SDK Manager → Install Android 14 (API 34) |
| APK won't install | Enable "Install unknown apps" in phone settings |
| App crashes on launch | Check logcat; likely API key issue |
| "Native bridge not available" | Must run on Android device/emulator, not browser |
