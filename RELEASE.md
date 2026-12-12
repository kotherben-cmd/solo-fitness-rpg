# Release-Checkliste

## Vor dem Store
- [ ] Eigene App-Icons, Splash und Store-Grafiken (keine Solo-Leveling-Assets, Namen sind original)
- [ ] `ios.bundleIdentifier` / `android.package` in `app.json` auf eure Domain anpassen
- [ ] Anti-Cheat: Quest-/XP-/Loot-Vergabe in Supabase Edge Functions verschieben
- [ ] Datenschutzerklärung als Webseite veröffentlichen (Text-Vorlage: `app/privacy.tsx`), Impressum
- [ ] Supabase: E-Mail-Bestätigung aktivieren, SMTP-Absender einrichten, Backups prüfen, Region EU
- [ ] Google Maps API Key (Android) als EAS-Secret `GOOGLE_MAPS_API_KEY`
- [ ] MediaPipe-Modell/WASM statt CDN selbst hosten oder in die App bündeln (Offline, Datenschutz)

## Google Play
- [ ] Health-Connect-Deklaration in der Play Console (Schritte lesen), Freigabe kann bis zu 7 Tage dauern
- [ ] Data-Safety-Formular: Gesundheitsdaten, Standort (nicht gespeichert), Kamera (nur lokal)
- [ ] `eas build --profile production --platform android` und `eas submit`

## App Store
- [ ] Apple Developer Account (99 USD/Jahr)
- [ ] Privacy Nutzungsbeschreibungen (Kamera, Standort, Bewegung) sind in `app.json` hinterlegt
- [ ] Altersfreigabe, Gesundheits-Disclaimer ("kein medizinischer Rat")
- [ ] `eas build --profile production --platform ios` und `eas submit`

## Tests
- [ ] Pose-Erkennung auf mindestens 3 Geräten (Samsung, Pixel, iPhone), verschiedene Lichtverhältnisse
- [ ] Schwellwerte in `src/engine/repCounter.ts` mit echten Aufnahmen kalibrieren
- [ ] Zwei Konten: Freundschaft, Rangliste, Raid-Party
