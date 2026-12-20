#!/bin/sh
# Builds build/DeskWide.app (universal) with its Safari extension inside. No Xcode needed, only Command Line Tools.
# SIGN="Apple Development: …" ./build-app.sh signs with that identity (Safari needs a real signature
# unless Develop > Allow Unsigned Extensions is on); without SIGN it signs ad hoc.
set -e
cd "$(dirname "$0")"
node test.js
APP=build/DeskWide.app
EXT="$APP/Contents/PlugIns/DeskWide Extension.appex"
rm -rf build && mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$EXT/Contents/MacOS" "$EXT/Contents/Resources"
for a in arm64 x86_64; do
  swiftc -O -target $a-apple-macos14.0 -parse-as-library app/main.swift -o build/app-$a
  swiftc -O -target $a-apple-macos14.0 -application-extension -module-name DeskWideExtension appex/Handler.swift \
    -Xlinker -e -Xlinker _NSExtensionMain -o build/ext-$a
done
lipo -create build/app-arm64 build/app-x86_64 -output "$APP/Contents/MacOS/DeskWide"
lipo -create build/ext-arm64 build/ext-x86_64 -output "$EXT/Contents/MacOS/DeskWide Extension"
rm build/app-* build/ext-*
cp Info.plist "$APP/Contents/"; cp design/AppIcon.icns "$APP/Contents/Resources/"
cp appex/Info.plist "$EXT/Contents/"
cp -R extension/ "$EXT/Contents/Resources/"
ID="${SIGN:--}"
codesign --force --options runtime --entitlements sandbox.entitlements --sign "$ID" "$EXT"
codesign --force --options runtime --entitlements sandbox.entitlements --sign "$ID" "$APP"
echo "built $APP"
if [ "$1" = "--zip" ]; then ditto -c -k --keepParent "$APP" build/DeskWide-mac.zip; echo "zipped build/DeskWide-mac.zip"; fi
