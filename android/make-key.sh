#!/bin/sh
# Creates the app's signing key once, outside the repository. The password is never printed.
K=/c/Users/user/getlynow-keys
[ -f "$K/getlynow.jks" ] && exit 0
mkdir -p "$K"
P=$(node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))")
/c/Users/user/AppData/Local/Programs/jdk17/bin/keytool -genkeypair -keystore "$(cygpath -w "$K/getlynow.jks")" \
  -storepass "$P" -keypass "$P" -alias getlynow -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=GETLYNOW, O=GETLYNOW, C=KR" >/dev/null 2>&1
printf 'storeFile=getlynow.jks\nstorePassword=%s\nkeyAlias=getlynow\nkeyPassword=%s\n' "$P" "$P" > "$K/keystore.properties"
