# Córtenla

App Android para bloquear llamadas comerciales en Chile.

## Qué hace

Permite activar/desactivar el bloqueo de dos tipos de números:

- **800 (80x)** — Telemarketing que no tiene relación contigo
- **600** — Empresas con las que tienes o tuviste contrato

El filtrado ocurre completamente en el dispositivo. La app no accede a tus contactos, no usa internet y no tiene servidor.

## Requisitos

- Android 10 (API 29) o superior
- El permiso de "servicio de filtrado de llamadas" que Android solicita al activar la app

## Cómo correr

```bash
npm install
npm run android
```

Requiere Android Studio con SDK y un dispositivo o emulador conectado.

## Stack

- React Native 0.81 + Expo (bare workflow)
- Módulo nativo en Kotlin usando `CallScreeningService`

## Licencia

MIT
