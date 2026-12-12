# Solo Fitness RPG

Fitness-RPG im "System"-Look: tägliche Quests, KI-geprüfte Übungen, Attribute, Dungeons und Loot.
Stack: React Native (Expo, TypeScript, expo-router) + Supabase.

## Starten

```bash
npm install
cp .env.example .env   # Supabase-URL und Anon-Key eintragen
npx expo start
```

- Schnelltest: App "Expo Go" auf dem Handy installieren und den QR-Code scannen (Android und iPhone).
- Für Schrittzähler im Hintergrund und Pose-Erkennung braucht es später einen Dev-Build (`eas build --profile development --platform android`).

## Struktur

- `app/` Screens (expo-router), Tabs: Status, Quests, Karte, Profil
- `src/theme/` Farben und Abstände
- `src/components/` UI-Bausteine (SystemWindow, StatBar, SystemButton)
- `src/lib/supabase.ts` Supabase-Client
- `supabase/migrations/` Datenbankschema

## Roadmap

Phase 1 Kern, Phase 2 Pose-KI, Phase 3 Fitness, Phase 4 Karte und Dungeons, Phase 5 Multiplayer, Phase 6 Release.
