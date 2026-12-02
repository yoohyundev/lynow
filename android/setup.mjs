// Writes the Android project's small config and resource files.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const w = (file, text) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.trimStart());
};
const res = "app/src/main/res/";

w("settings.gradle", `
pluginManagement { repositories { google(); mavenCentral(); gradlePluginPortal() } }
dependencyResolutionManagement { repositories { google(); mavenCentral() } }
rootProject.name = "getlynow"
include ":app"
`);
w("build.gradle", `
plugins { id "com.android.application" version "8.13.0" apply false }
`);
w("gradle.properties", `
org.gradle.jvmargs=-Xmx1536m
android.useAndroidX=false
`);
w(".gitignore", `
.gradle/
build/
app/build/
local.properties
*.jks
keystore.properties
`);
w("app/build.gradle", `
plugins { id "com.android.application" }

// The signing key lives outside this (public) repository.
def keyFile = new File(System.getProperty("user.home"), "getlynow-keys/keystore.properties")
def keys = new Properties()
if (keyFile.exists()) keyFile.withInputStream { keys.load(it) }

android {
    namespace "com.getlynow.app"
    compileSdk 34

    defaultConfig {
        applicationId "com.getlynow.app"
        minSdk 26
        targetSdk 34
        versionCode 3
        versionName "1.2.0"
    }
    signingConfigs {
        release {
            if (keyFile.exists()) {
                storeFile new File(keyFile.parentFile, keys["storeFile"])
                storePassword keys["storePassword"]
                keyAlias keys["keyAlias"]
                keyPassword keys["keyPassword"]
            }
        }
    }
    buildTypes {
        release {
            minifyEnabled false
            if (keyFile.exists()) signingConfig signingConfigs.release
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}
`);
w("app/src/main/AndroidManifest.xml", `
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:theme="@style/AppTheme"
        android:usesCleartextTraffic="false">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:configChanges="orientation|screenSize|keyboardHidden|uiMode"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`);
w(res + "values/strings.xml", `
<resources>
    <string name="app_name">GETLYNOW</string>
</resources>
`);
w(res + "values/styles.xml", `
<resources>
    <!-- Brand blue. The window shows the logo on blue until the first page is ready. -->
    <style name="AppTheme" parent="android:Theme.Material.Light.NoActionBar">
        <item name="android:windowBackground">@drawable/splash</item>
        <item name="android:statusBarColor">#4C5CE6</item>
        <item name="android:navigationBarColor">#4C5CE6</item>
        <item name="android:colorAccent">#4C5CE6</item>
    </style>
</resources>
`);
const mark = (size, scale) => `
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${size}dp" android:height="${size}dp" android:viewportWidth="512" android:viewportHeight="512">
    <group android:pivotX="256" android:pivotY="256" android:scaleX="${scale}" android:scaleY="${scale}">
        <path android:pathData="M352.4,141.1A150,150 0,1 0,406 256" android:strokeColor="#FFFFFF" android:strokeWidth="64" android:strokeLineCap="round" android:fillColor="#4C5CE600" />
        <path android:pathData="M256,256m-60,0a60,60 0,1 0,120 0a60,60 0,1 0,-120 0" android:fillColor="#FDD72B" />
    </group>
</vector>
`;
w(res + "drawable/ic_mark.xml", mark(108, 0.44));
w(res + "drawable/ic_mark_large.xml", mark(96, 0.8));
w(res + "drawable/splash.xml", `
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item><color android:color="#4C5CE6" /></item>
    <item android:drawable="@drawable/ic_mark_large" android:gravity="center" android:width="96dp" android:height="96dp" />
</layer-list>
`);
w(res + "drawable/ic_bg.xml", `
<shape xmlns:android="http://schemas.android.com/apk/res/android"><gradient android:angle="315" android:startColor="#7C8AF8" android:endColor="#4050DC" /></shape>
`);
w(res + "mipmap-anydpi-v26/ic_launcher.xml", `
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_bg" />
    <foreground android:drawable="@drawable/ic_mark" />
    <monochrome android:drawable="@drawable/ic_mark" />
</adaptive-icon>
`);
w("app/src/main/assets/offline.html", `
<!doctype html>
<html lang="ko">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>GETLYNOW</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #4c5ce6; color: #fff; font-family: sans-serif; text-align: center; }
  svg { width: 72px; height: 72px; }
  p { margin: 20px 0 24px; color: #e3e7ff; }
  button { height: 52px; padding: 0 28px; border-radius: 999px; border: 0; background: #fdd72b; color: #1c2260; font-size: 16px; font-weight: 700; }
</style>
<main>
  <svg viewBox="84 84 344 344"><path d="M352.4 141.1A150 150 0 1 0 406 256" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round"/><circle cx="256" cy="256" r="60" fill="#fdd72b"/></svg>
  <p>인터넷에 연결되어 있지 않아요.</p>
  <button onclick="location.replace('https://www.getlynow.com/')">다시 시도</button>
</main>
</html>
`);
w("local.properties", "sdk.dir=C\\:\\\\Users\\\\user\\\\AppData\\\\Local\\\\Android\\\\Sdk\n");
