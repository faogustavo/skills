---
name: mobile-security-review
description: "Extends `do-code-review` with mobile app security checks based on OWASP MASVS. Use when you review a change to an Android or iOS app, or to a Kotlin Multiplatform, Flutter, or React Native app."
license: MIT
metadata:
  requires: "do-code-review"
---

# Mobile security review

Load the `do-code-review` skill. That skill runs the review. This skill adds mobile checks to its security axis. Do not repeat the generic security checks of the core here.

The checks follow the control groups of [OWASP MASVS](https://mas.owasp.org/MASVS/). Give the control ID as the rule in the evidence of a finding, for example `MASVS-STORAGE-2`. For test details of a control, read the [MASTG](https://mas.owasp.org/MASTG/).

## 1. Map the change to the platforms

Find the platforms that the diff touches:

- Android: `AndroidManifest.xml`, Gradle build files, files in `res/xml/`, Kotlin or Java code.
- iOS: `Info.plist`, `*.entitlements`, `PrivacyInfo.xcprivacy`, Xcode build settings, Swift or Objective-C code.
- Cross-platform: shared Kotlin, Dart, or JavaScript code, and the native `android/` and `ios/` folders.

In shared code, check each platform implementation. A safe Android `actual` does not make the iOS `actual` safe. A Flutter or React Native plugin runs native code. Check the native side when the diff adds a plugin or changes its native code.

List the sensitive data that the change handles: credentials, tokens, keys, personal data, payment data. Apply the checks below with most weight to that data.

Done when you have the platforms and the sensitive data that the change touches.

## 2. Label the severity

Use the labels of the core. These defaults apply. The spec or the threat model of the app can change them.

Label these findings **Critical:** by default:

- The app or the repo contains a secret that grants access: a private API key, a server credential, a signing key.
- The app sends credentials, tokens, or personal data over cleartext HTTP.
- The release build accepts any certificate, or App Transport Security (ATS) is off for all domains.
- Only client code controls access that the server must enforce, such as a local "premium" or "admin" flag.
- An exported component or a deep link does a sensitive action without a check of the caller.
- An exported component or a deep link returns sensitive data without a check of the caller.
- A JavaScript bridge gives sensitive functions to web content that the app does not control.
- The change adds a dependency version with a known critical or high vulnerability. The code can reach it, or you cannot tell.

Give these findings no prefix (required) by default:

- The app writes sensitive data to logs, backups, or plaintext files.
- A biometric check unlocks no key.
- The code uses a weak cipher mode.
- The app switcher or a screenshot can capture a sensitive screen.

Label each MASVS-RESILIENCE finding **Optional:** or **Consider:**, unless the spec or the threat model requires the control.

Done when each mobile finding has a label and a MASVS group. Add the control ID when you know it.

## 3. Apply the checks

Apply each group that the diff touches. The groups are in order of usual impact. Read [references/patterns.md](references/patterns.md) when you need to recognize a risky pattern in Kotlin, Swift, XML, or plist code.

### Storage: [MASVS-STORAGE](https://mas.owasp.org/MASVS/05-MASVS-STORAGE/)

- Search the diff for keys, tokens, and passwords in code, resources, build files, and plists. Each value in the binary is public. A value from `local.properties`, `BuildConfig`, `.xcconfig`, or `--dart-define` is also in the binary.
- Some keys must ship, such as a maps key. Ask the author for proof of the key restrictions in the vendor console.
- Check that each new log call writes no tokens, credentials, or personal data in a release build.
- Check that sensitive files go to app-private storage, not to shared or external storage.
- Android: check that the app encrypts secrets with a key from Android Keystore. Plain `SharedPreferences`, DataStore, Room, and files are not encrypted.
- Android: flag new uses of `EncryptedSharedPreferences`, `EncryptedFile`, and `MasterKey`. The `androidx.security:security-crypto` library deprecated them in favor of direct use of Android Keystore.
- Android: check `allowBackup`, `fullBackupContent`, and `dataExtractionRules` in the manifest. They must exclude tokens and keys from cloud backup and device transfer.
- Android: for target API 31 and higher, `allowBackup="false"` does not stop device-to-device transfer on many devices. Check that `dataExtractionRules` excludes the secrets from each transfer type that it lists.
- iOS: check that secrets go to the Keychain, not to `UserDefaults`, plists, or plain files.
- iOS: check the Keychain accessibility class. Use a `...ThisDeviceOnly` class for secrets. Flag `kSecAttrAccessibleAlways` and its variants.
- iOS: check the file protection class of sensitive files. Use `.complete` for data that the app does not read in the background.
- iOS: check that sensitive files in backed-up folders set `isExcludedFromBackup`.
- Flutter `shared_preferences`, React Native `AsyncStorage`, and plain key-value stores in KMP keep plaintext. Check that secrets use a Keychain or Keystore wrapper.

### Network: [MASVS-NETWORK](https://mas.owasp.org/MASVS/08-MASVS-NETWORK/)

- Android: check that `usesCleartextTraffic` and the Network Security Config permit no cleartext to production hosts.
- Android: check that the app trusts user-added CAs only in `<debug-overrides>`.
- Android: flag each custom `TrustManager`, `HostnameVerifier`, or `onReceivedSslError` that skips certificate checks.
- iOS: flag `NSAllowsArbitraryLoads` and each new exception domain in `NSAppTransportSecurity`. Ask the author for the reason of each exception.
- iOS: flag each authentication challenge handler that trusts a server without `SecTrustEvaluateWithError`.
- Pinning: when the change adds pinning, check for a backup pin and a plan for key rotation. A wrong pin blocks all users until the next release.
- Pinning: pin the public key (SPKI), not the leaf certificate. Check that debug pin overrides do not ship.
- Label a missing pin **Consider:**, unless the threat model requires pinning (`MASVS-NETWORK-2`).

### Authentication: [MASVS-AUTH](https://mas.owasp.org/MASVS/07-MASVS-AUTH/)

- Check that OAuth or OpenID login uses the system browser with PKCE, not an embedded WebView. Android uses Custom Tabs. iOS uses `ASWebAuthenticationSession`.
- Check that logout deletes the local tokens and asks the server to revoke them.
- Android: check that `BiometricPrompt` gets a `CryptoObject` with a key that requires user authentication.
- Android: flag an `onAuthenticationSucceeded` that only sets a flag or opens a screen.
- iOS: flag code that uses the result of `LAContext.evaluatePolicy` as the only gate. Keep the secret in a Keychain item with a `SecAccessControl` flag instead.
- Check the reaction to a new biometric enrollment. Android uses `setInvalidatedByBiometricEnrollment`. iOS uses `.biometryCurrentSet`, not `.biometryAny`.
- Check that sensitive operations, such as a payment or a password change, ask for a new authentication (`MASVS-AUTH-3`).

### Platform: [MASVS-PLATFORM](https://mas.owasp.org/MASVS/09-MASVS-PLATFORM/)

- Android: check `android:exported` on each new component. An exported component needs a permission, or a check of each input from the intent.
- Android: check that a `FileProvider` shares only narrow paths, not `root-path` or the full files folder.
- Android: flag code that starts an `Intent` that it reads from the extras of an incoming intent.
- Android: check that each `PendingIntent` uses `FLAG_IMMUTABLE`. A mutable `PendingIntent` needs an explicit intent.
- Android: check that HTTPS App Links set `android:autoVerify="true"` and that `assetlinks.json` lists the app.
- iOS: any app can claim a custom URL scheme. Flag tokens or codes that arrive through a custom scheme. Prefer Universal Links.
- Treat each deep link parameter as untrusted input. A deep link must not start a sensitive action without a prompt to the user.
- A deep link must not load an arbitrary URL into a WebView.
- WebView: check that JavaScript is on only when the page needs it.
- WebView: check that a JavaScript bridge loads only content that the app controls. Android uses `addJavascriptInterface`, iOS uses `WKScriptMessageHandler`.
- WebView: check that each bridge method is safe to call from each page that the WebView can load.
- Android WebView: flag `setAllowFileAccess(true)`, `setAllowFileAccessFromFileURLs`, and `setAllowUniversalAccessFromFileURLs`. Prefer `WebViewAssetLoader`.
- iOS WebView: check that `loadFileURL(_:allowingReadAccessTo:)` gives access to the smallest folder possible.
- Apply the same WebView checks to `webview_flutter` and `react-native-webview`.
- UI: check that screens with secrets set `FLAG_SECURE` on Android. On iOS, check that the app hides them before the app switcher snapshot.
- UI: check that password fields use a password input type, so that the keyboard does not learn them.
- UI: check that copied secrets are marked as sensitive on Android, and as local-only with an expiry on iOS.
- UI: check that notifications show no secrets, such as one-time codes, on the lock screen.

### Cryptography: [MASVS-CRYPTO](https://mas.owasp.org/MASVS/06-MASVS-CRYPTO/)

- Flag ECB mode, a fixed or reused IV, MD5 or SHA-1 for a security purpose, and custom algorithms.
- Check that keys and tokens come from a secure random source: `SecureRandom`, `SecRandomCopyBytes`, or CryptoKit.
- Check that the app generates keys in Android Keystore, the Secure Enclave, or the Keychain. Flag keys in code or keys from device IDs.
- Check that each Keystore key allows only the purposes that the code needs.

### Code: [MASVS-CODE](https://mas.owasp.org/MASVS/10-MASVS-CODE/)

- Flag a lower `minSdk` or iOS deployment target that has no reason in the spec.
- If the app forces updates, check that the change keeps the update check.
- The core checks changed dependencies against OSV (`MASVS-CODE-3`). Add these mobile points:
  - CocoaPods packages are not in OSV. Report them as "not checked".
  - For a Gradle version catalog (`libs.versions.toml`), give the catalog versions to the OSV script as `Maven` packages.
  - For SwiftPM, give the packages to the OSV script with the `SwiftURL` ecosystem. A clean result is weak evidence.
  - For Flutter or React Native plugins, check the native dependencies that the plugin adds, too.
- Android: flag SQL that `rawQuery` or `execSQL` builds from strings. Room `@Query` parameters are safe.
- Android: flag `Serializable` or untyped `getParcelableExtra` on data from another app.
- Android: flag zip extraction that does not reject `..` in entry names.
- Android: flag `DexClassLoader` or native libraries loaded from a writable path.
- iOS: flag `NSKeyedUnarchiver` without secure coding. Use `unarchivedObject(ofClass:from:)`.
- iOS: flag `String(format:)` or `NSLog` with user input as the format.
- Flag a release build that sets `debuggable`, or that calls `setWebContentsDebuggingEnabled(true)`.

### Privacy: [MASVS-PRIVACY](https://mas.owasp.org/MASVS/12-MASVS-PRIVACY/)

- Check that each new permission is the smallest one that works. Examples: coarse location, not fine location. The photo picker, not media read access.
- Flag `QUERY_ALL_PACKAGES` and background location without a reason in the spec.
- iOS: check that each new usage description string tells the user the specific reason.
- Flag hardware IDs such as the IMEI or the serial number. Check that the app reads the advertising ID only after consent.
- iOS: check that the app reads the IDFA only after App Tracking Transparency allows it.
- iOS: when the change adds an SDK or collects new data, check `PrivacyInfo.xcprivacy` of the app and of the SDK.
- iOS: check the collected data types, the tracking domains, and the reasons for each required-reason API.
- Android: the Play data safety form is not in the repo. When the change collects new data, add an **FYI** that the form needs an update.
- Check that analytics and ad SDKs start only after the user gives consent, not at app start.

### Resilience: [MASVS-RESILIENCE](https://mas.owasp.org/MASVS/11-MASVS-RESILIENCE/)

MASVS treats these controls as defense in depth. Their absence is not a vulnerability. Ask for them only when the spec or the threat model needs them.

When the change adds a resilience control, check these points:

- Root, jailbreak, and tamper checks: the server must check the Play Integrity or App Attest token. A local result is easy to bypass.
- Check that a failed check does not block legitimate users, such as users of custom Android builds. The threat model can accept that risk.
- Android: check that the release build sets `isMinifyEnabled = true` and that keep rules are not broader than necessary.
- Flutter: check that the release build uses `--obfuscate` with `--split-debug-info`.
- Flag obfuscation that the author gives as protection for a secret. Obfuscation does not hide a secret.

Done when you applied each group that the diff touches, and each finding names its MASVS group.

## 4. Check the OWASP Mobile Top 10

Check all ten risks of the [OWASP Mobile Top 10 2024](https://owasp.org/www-project-mobile-top-10/) in each review, also when the diff looks unrelated. The checks of step 3 cover most of them. This step makes sure that no risk is skipped.

| ID | Risk | What to check in the diff | MASVS group |
| -- | ---- | ------------------------- | ----------- |
| M1 | Improper Credential Usage | Credentials or keys in code, resources, or build files. Credentials sent or stored without protection. | STORAGE, AUTH |
| M2 | Inadequate Supply Chain Security | Changed dependencies and SDKs. The core checks them against OSV. Also check the source of each SDK and the signing of the build. | CODE |
| M3 | Insecure Authentication/Authorization | Access that only the client enforces. Biometrics that unlock no key. Sensitive actions without a new authentication. | AUTH |
| M4 | Insufficient Input/Output Validation | Data from deep links, intents, WebViews, files, and the server. Queries built from strings, unsafe deserialization, and zip paths. | PLATFORM, CODE |
| M5 | Insecure Communication | Cleartext traffic, disabled certificate checks, ATS exceptions, and the pinning setup. | NETWORK |
| M6 | Inadequate Privacy Controls | New permissions, personal data in logs or analytics, consent before tracking, and privacy manifests. | PRIVACY |
| M7 | Insufficient Binary Protections | Secrets that only obfuscation hides. Obfuscation and tamper checks, when the threat model needs them. | RESILIENCE |
| M8 | Security Misconfiguration | Exported components, `debuggable` builds, backup rules, WebView settings, and file permissions. | PLATFORM, CODE |
| M9 | Insecure Data Storage | Secrets outside Keystore or Keychain, data in shared storage, caches, logs, backups, and screenshots. | STORAGE |
| M10 | Insufficient Cryptography | Weak algorithms and modes, fixed IVs, weak random sources, and keys in code. | CRYPTO |

Give each risk one of these results:

- A finding.
- A "Cleared" line, with the fact that makes it safe.
- A "Declined to judge" line, with the reason.
 A risk that the diff does not touch gets "Cleared: not touched by the diff".

Done when each of the ten risks has a result.

## 5. Report

Put the mobile findings in the report of the core, on the security axis. Give the Top 10 ID with the MASVS group when one applies, for example `M9, MASVS-STORAGE`. In "Declined to judge", list each group or platform that you did not check, with the reason. Examples: no access to the iOS code, or OSV did not cover a dependency.

Add a "Mobile Top 10" list to the report, with one line for each risk: M1 to M10, and its result.

Done when the report has the Mobile Top 10 list. Each touched group has findings, a "Cleared" line, or a "Declined to judge" line.
