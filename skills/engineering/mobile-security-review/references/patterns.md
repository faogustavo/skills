# Risky patterns

Read this file when you need to recognize a risky pattern in a diff. Each section shows a pattern to flag and the safer form. The section title gives the MASVS group.

## Storage

A value from `local.properties` still ships in the APK:

```kotlin
buildConfigField("String", "API_SECRET", "\"${localProps["apiSecret"]}\"") // Flag
```

Exclude secrets from cloud backup and from device transfer:

```xml
<application
    android:dataExtractionRules="@xml/data_extraction_rules"
    android:fullBackupContent="@xml/backup_rules">

<!-- res/xml/data_extraction_rules.xml -->
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="auth.xml" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="auth.xml" />
    </device-transfer>
</data-extraction-rules>
```

Protect a sensitive file on iOS, and keep it out of backups:

```swift
try data.write(to: fileURL, options: .completeFileProtection)
var values = URLResourceValues()
values.isExcludedFromBackup = true
try fileURL.setResourceValues(values)
```

## Network

Flag code that accepts each certificate:

```kotlin
override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {} // Flag

override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
    handler.proceed() // Flag
}
```

A safe Network Security Config. User CAs are trusted only in debug builds:

```xml
<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
    <domain-config>
        <domain includeSubdomains="true">api.example.com</domain>
        <pin-set expiration="2027-01-01">
            <pin digest="SHA-256">PRIMARY_SPKI_HASH_BASE64</pin>
            <pin digest="SHA-256">BACKUP_SPKI_HASH_BASE64</pin>
        </pin-set>
    </domain-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

Flag App Transport Security (ATS) off for all domains:

```xml
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>
```

## Authentication

Flag a biometric check that only sets a flag:

```kotlin
override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
    isUnlocked = true // Flag
}
```

Bind the prompt to a key that needs the user. Decrypt with `result.cryptoObject?.cipher` after success:

```kotlin
val spec = KeyGenParameterSpec.Builder("token_key", PURPOSE_ENCRYPT or PURPOSE_DECRYPT)
    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
    .setUserAuthenticationRequired(true)
    .setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG) // API 30 and higher
    .setInvalidatedByBiometricEnrollment(true)
    .build()

prompt.authenticate(info, BiometricPrompt.CryptoObject(cipher))
```

Flag the iOS equivalent of the flag check:

```swift
context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: reason) { ok, _ in
    if ok { showAccount() } // Flag
}
```

Let the Keychain release the secret only after biometric authentication:

```swift
let access = SecAccessControlCreateWithFlags(
    nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .biometryCurrentSet, nil
)!
let query: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccount as String: "refresh_token",
    kSecValueData as String: tokenData,
    kSecAttrAccessControl as String: access,
]
SecItemAdd(query as CFDictionary, nil)
```

## Platform

Flag intent redirection:

```kotlin
val next = intent.getParcelableExtra<Intent>("next")
startActivity(next) // Flag
```

Make a `PendingIntent` immutable, with an explicit intent:

```kotlin
PendingIntent.getActivity(
    context, 0, Intent(context, DetailActivity::class.java),
    PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
)
```

Protect an exported service with a permission at the `signature` level:

```xml
<permission android:name="com.example.permission.SYNC" android:protectionLevel="signature" />
<service
    android:name=".SyncService"
    android:exported="true"
    android:permission="com.example.permission.SYNC" />
```

Flag a WebView that can load third-party pages with these settings:

```kotlin
webView.settings.javaScriptEnabled = true
webView.addJavascriptInterface(bridge, "App") // Flag
webView.settings.allowFileAccess = true // Flag
```

Load local content through `WebViewAssetLoader` instead of `file://` URLs:

```kotlin
val loader = WebViewAssetLoader.Builder()
    .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(context))
    .build()
```

Block screenshots of a sensitive screen on Android:

```kotlin
window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
```

Mark a copied secret as sensitive on Android, and as local-only with an expiry on iOS:

```kotlin
clip.description.extras = PersistableBundle().apply {
    putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true)
}
```

```swift
UIPasteboard.general.setItems(
    [[UTType.plainText.identifier: code]],
    options: [.localOnly: true, .expirationDate: Date().addingTimeInterval(60)]
)
```
