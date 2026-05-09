# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start Metro bundler (dev)
npm start

# Build and run on Android device/emulator
npm run android
# or: npx expo run:android

# Build Android APK via Gradle directly
cd android && ./gradlew assembleDebug
```

> iOS is not supported in this project.

## Architecture

**Córtenla** is an Android-only React Native (Expo bare workflow) app that blocks Chilean commercial phone numbers using Android's `CallScreeningService` API (requires Android 10 / API 29+).

### How it works end-to-end

1. The user grants the app the `ROLE_CALL_SCREENING` role via Android's system dialog.
2. When a call arrives, Android invokes `CortenlaScreeningService.onScreenCall()`.
3. The service reads two booleans from `SharedPreferences` (`cortenla_prefs`) and blocks the call if the number matches the configured regex patterns.
4. The JS layer (App.js) reads and writes those same SharedPreferences via the `CallFilterModule` native module.

### Key files

| File | Purpose |
|------|---------|
| `App.js` | Single-screen UI — two toggles (80x / 600) plus role-request flow |
| `android/app/src/main/java/com/cortenla/CortenlaScreeningService.kt` | Android `CallScreeningService` — intercepts calls, applies regex filters |
| `android/app/src/main/java/com/cortenla/CallFilterModule.kt` | React Native native module — bridge between JS and SharedPreferences/RoleManager |
| `android/app/src/main/java/com/cortenla/CallFilterPackage.kt` | Registers `CallFilterModule` with React Native |
| `android/app/src/main/java/com/cortenla/MainApplication.kt` | Adds `CallFilterPackage()` to the package list |
| `android/app/src/main/AndroidManifest.xml` | Declares `CortenlaScreeningService` with `BIND_SCREENING_APP` permission |

### Number normalization

Incoming numbers arrive in E.164 format (`+56XXXXXXXXX`) or local format. `CortenlaScreeningService` strips the `+56` / `56` country code prefix before applying regex:
- **80x pattern**: `^80\d.*` — blocks 800, 801, 802, … numbers
- **600 pattern**: `^600.*` — blocks all 600-XXXXXXX numbers

### SharedPreferences keys

Both `CortenlaScreeningService` (Kotlin, reads on every call) and `CallFilterModule` (writes on user toggle) share the same `cortenla_prefs` file:
- `block_80x` (Boolean)
- `block_600` (Boolean)

### Native module pattern

`CallFilterModule` uses the legacy `ReactContextBaseJavaModule` + `@ReactMethod` pattern (not TurboModule). This works via React Native's interop layer even with `newArchEnabled=true`. The `requestScreeningRole` method launches an Android system dialog and resolves/rejects its Promise via a `BaseActivityEventListener` registered in `init {}`.

### Adding new block patterns

1. Add a new `@ReactMethod` pair in `CallFilterModule.kt` (getter + setter).
2. Add the corresponding regex in `CortenlaScreeningService.onScreenCall()`.
3. Add a new `ToggleRow` in `App.js`.
