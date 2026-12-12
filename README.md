# Solo Fitness RPG

Fitness-RPG im "System"-Look: tägliche Quests, KI-geprüfte Übungen, Attribute, Dungeons auf der echten Karte, Loot, Freunde.
Stack: React Native (Expo SDK 58, TypeScript, expo-router) + Supabase (Auth, Postgres, RLS).

## Starten

```bash
npm install --legacy-peer-deps
cp .env.example .env     # Supabase-URL und Publishable-Key eintragen
npm test                 # Engine-Tests (Pose-Zähler, Loot, Dungeons)
npx expo start
```

Expo Go reicht für UI, Login, Quests und Karte-ohne-Google. Für **Schrittzähler (Health Connect)**, **Karte auf Android** und
Benachrichtigungen braucht es einen Dev-Build:

```bash
npm i -g eas-cli && eas login
GOOGLE_MAPS_API_KEY=... eas build --profile development --platform android
```

## Datenbank

`supabase/migrations/0001_init.sql`, `0002_world_social.sql` und `0003_server_authority.sql` im Supabase SQL-Editor ausführen (alle drei sind auf dem Projekt bereits eingespielt).
In Supabase unter Authentication → Providers → Email "Confirm email" ausschalten, wenn du schnell testen willst.

## Wie es funktioniert

| Bereich | Umsetzung |
| --- | --- |
| Quests | `src/game/quests.ts`, Tages-Reset über lokale Mitternacht, Penalty Zone (20 % XP bei komplett verpasstem Tag) |
| Pose-KI | `src/engine/poseHtml.ts` lässt MediaPipe Pose Landmarker (on-device) in einer WebView auf der Frontkamera laufen. `src/engine/measure.ts` + `repCounter.ts` zählen nur Wiederholungen mit voller Tiefe, gerader Haltung und sauberem Tempo |
| Technik-Score | 0-100 pro Wiederholung (Tiefe 40, Haltung 40, Tempo 20), schlechte Wiederholungen zählen nicht |
| Schritte | Android: Health Connect, iOS: CoreMotion. Das Betriebssystem zählt im Hintergrund, die App liest nur aus |
| Kalorien | MET-Formel (`src/engine/calories.ts`), Gewicht aus dem letzten Eintrag |
| Karte | `react-native-maps`, Tore werden deterministisch aus GPS-Zellen erzeugt (`src/game/dungeons.ts`), Betreten nur im Umkreis von 150 m |
| Loot | `src/game/loot.ts`, Seltenheit hängt vom Tor-Rang ab, ausgerüstete Items erhöhen Attribute |
| Social | Freunde, Ranglisten, Raid-Party per Code (bis 4 Spieler, +25 % XP je Mitspieler) |
| Datenschutz | Einwilligung beim Onboarding, Datenexport, Konto-Löschung (`delete_my_account`), Körperdaten nie öffentlich (`public_profiles`-View) |

## Bekannte Grenzen (ehrlich)

- Pose-Erkennung und Schrittzähler sind ohne echtes Gerät nicht getestet. Die Winkel-Logik ist durch Unit-Tests abgedeckt, die Kamera-Schicht muss auf dem Handy abgenommen werden. Schwellwerte in `repCounter.ts` ggf. anpassen.
- Anti-Cheat: XP, Level, Quests, Dungeon-Belohnungen und Loot werden nur von SQL-Funktionen auf dem Server vergeben (`0003`), Clients dürfen diese Tabellen nicht mehr direkt schreiben. Offen bleibt, dass ein manipulierter Client einen falschen Technik-Score oder Tor-Rang melden könnte.
- Hintergrund-GPS-Läufe laufen nur bei geöffnetem Bildschirm.
- Raid-Fortschritt wird alle 4 Sekunden abgefragt (kein Realtime).

## Release-Checkliste

Siehe [RELEASE.md](RELEASE.md).
