#!/usr/bin/env bash
# Startet die APK im Emulator und gibt das Absturzprotokoll aus.
adb install -r SoloFitness.apk || exit 0
adb logcat -c
adb shell monkey -p com.kotherben.solofitness -c android.intent.category.LAUNCHER 1
sleep 12
adb exec-out screencap -p > shot-1.png
sleep 18
adb exec-out screencap -p > shot-2.png
echo "=== PROZESS ==="
adb shell pidof com.kotherben.solofitness || echo "APP LAEUFT NICHT (abgestuerzt)"
echo "=== ABSTURZ-LOG ==="
adb logcat -d -t 3000 | grep -E "AndroidRuntime|FATAL|ReactNative|ReactNativeJS|SoLoader|UnsatisfiedLink|Exception|Error" | head -150
