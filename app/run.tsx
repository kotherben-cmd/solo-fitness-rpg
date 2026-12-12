import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { StatBar } from '../src/components/StatBar';
import { colors } from '../src/theme/colors';
import { DAILY_QUESTS, useSession } from '../src/state/session';
import { distanceM } from '../src/game/dungeons';
import { caloriesForRun } from '../src/engine/calories';

/** GPS run. Segments with unrealistic speed (> 25 km/h, e.g. in a car) or poor accuracy are ignored. */
export default function Run() {
  useKeepAwake();
  const router = useRouter();
  const { completeQuest, weightKg } = useSession();
  const quest = DAILY_QUESTS.find((q) => q.id === 'run')!;
  const [running, setRunning] = useState(false);
  const [meters, setMeters] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const last = useRef<Location.LocationObject | null>(null);
  const sub = useRef<Location.LocationSubscription | null>(null);
  const finished = useRef(false);

  const start = async () => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      setMsg('Ohne Standortfreigabe kann ich den Lauf nicht messen.');
      return;
    }
    setMsg(null);
    setRunning(true);
    sub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 2000 },
      (loc) => {
        const prev = last.current;
        last.current = loc;
        if (!prev || (loc.coords.accuracy ?? 99) > 30) return;
        const d = distanceM(prev.coords.latitude, prev.coords.longitude, loc.coords.latitude, loc.coords.longitude);
        const dt = (loc.timestamp - prev.timestamp) / 1000;
        if (dt <= 0 || d / dt > 25 / 3.6) return;
        setMeters((m) => m + d);
      },
    );
  };

  useEffect(() => () => sub.current?.remove(), []);

  const km = meters / 1000;
  useEffect(() => {
    if (km >= quest.target && !finished.current) {
      finished.current = true;
      sub.current?.remove();
      setRunning(false);
      completeQuest(quest, km).then((e) => setMsg(e ?? 'Lauf abgeschlossen!'));
    }
  }, [km, quest, completeQuest]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16, gap: 16 }}>
      <SystemWindow title="Lauf-Quest">
        <Text style={{ color: colors.text, fontSize: 28, fontWeight: '800' }}>{km.toFixed(2)} km</Text>
        <Text style={{ color: colors.textDim, marginBottom: 8 }}>
          Ziel {quest.target} km · ca. {Math.round(caloriesForRun(km, weightKg))} kcal
        </Text>
        <StatBar label="FORTSCHRITT" value={Math.min(km, quest.target)} max={quest.target} color={colors.success} />
        {msg ? <Text style={{ color: colors.accent, marginTop: 8 }}>{msg}</Text> : null}
      </SystemWindow>
      <View style={{ gap: 12 }}>
        {!running && !finished.current ? <SystemButton label="Start" onPress={start} /> : null}
        <SystemButton label={finished.current ? 'Fertig' : 'Zurück'} onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
