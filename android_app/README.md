# MediSync AI for Android

The Android app packages the existing `static/` web client as local assets in an Android WebView using AndroidX WebKit's `WebViewAssetLoader`. It does not open Chrome. The Kotlin activity provides the system splash screen, Android back handling, secure local asset loading, file picking, downloads, and NFC tag reading.

## Backend connection

The existing FastAPI/SQLite backend remains the source of application data. On first launch, enter the HTTPS origin where that backend is deployed (for example, `https://health.example.org`). The app verifies `/api/analytics` before showing patient and pharmacy screens. Change the address later with **API Server** in the header. Deploy and configure the backend separately; the APK does not contain a server or local patient database.

API traffic and live WebSocket sync use that server. The URL is stored in the app's local WebView storage; no credentials or API keys are packaged. The repository currently has no staff login, user-account API, or authentication implementation. Do not expose its patient API to the public internet without placing it behind an authenticated, access-controlled deployment (such as a VPN or an authenticated reverse proxy).

The bundled interface and vendor libraries load offline. Patient lookup, registration, prescriptions, dispensing, inventory, analytics, queued notifications, and downloads need a reachable backend. The backend does not send SMS/WhatsApp messages; it only records queue entries. New databases start empty and are not populated with example patient, medicine, or challan data. Existing database rows are preserved by the additive migrations.

## Backend limitations

- No staff authentication or role authorization is implemented. Do not use real patient information until the API is protected by an authenticated deployment.
- There is no camera/document upload or OCR intake service. The challan screen can review backend-stored records; stock updates require an exact match to an existing product batch.
- Prescription text parsing only accepts explicit fields and never infers dose or quantity. It is not a clinical decision-support or drug-interaction system.
- Stock threshold checks compare inventory with configured buffer values; they are not consumption forecasts.
- Prescription records are queued, not digitally signed. Barcode verification, electronic signatures, official HMIS submission, and external notification delivery are not implemented.

## Build

Requirements: Android Studio with Android SDK 34 and JDK 17, plus Python 3 for synchronizing the web client into the Android assets.

From the repository root:

```powershell
py bundle_android_assets.py
cd android_app
.\gradlew.bat :app:assembleDebug :app:assembleRelease
```

APK outputs:

- Debug: `android_app/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android_app/app/build/outputs/apk/release/app-release.apk`

The release variant is signed with Android's standard debug key so it can be installed for testing. It is not signed with a private distribution key and must be re-signed with the publisher's protected key before Play Store or production distribution. The `Build Android APKs` GitHub Actions workflow builds both variants and uploads them as the `medisync-android-apks` artifact.

## Public web demo deployment

The root `render.yaml` defines a free Render web service for this repository's current feature branch. In Render, create a new Blueprint from this repository and select the `mugeshkumar0678-tech-give-to-web-page` branch. The service installs `requirements.txt`, serves the frontend and API from the same HTTPS origin, and uses an ephemeral SQLite path; the free service may sleep and demo records can be lost when it restarts or redeploys.

This deployment is a public demo, not a patient-data service. The API has no staff authentication or authorization. Do not enter real patient information or expose real records.

## Existing capabilities

The packaged web client calls the repository's existing FastAPI endpoints. NFC tag IDs are passed to patient lookup rather than mapped to a fixed demo patient. The backend lookup accepts the same RFID UID with or without common hyphen/colon separators.

The Android file picker and download integration do not add server features that the backend does not expose. NFC reads pass the scanned UID to the backend for lookup; a tag is not written or provisioned by this app.
