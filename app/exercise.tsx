import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCameraPermissions } from 'expo-camera';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { POSE_HTML } from '../src/engine/poseHtml';
import { measure } from '../src/engine/measure';
import { RepCounter } from '../src/engine/repCounter';
import { ExerciseId } from '../src/engine/types';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { colors } from '../src/theme/colors';
import { DAILY_QUESTS, useSession } from '../src/state/session';
import { DUNGEON_RESULT } from '../src/state/dungeonBridge';

const TITLES: Record<ExerciseId, string> = { pushup: 'Liegestütze', squat: 'Kniebeugen', situp: 'Sit-ups' };

/**
 * Camera exercise session. Params: exercise (pushup|squat|situp), target (reps),
 * questId (daily quest to complete) or dungeonId (report result back to the dungeon).
 */
export default function Exercise() {
  useKeepAwake();
  const router = useRouter();
  const { exercise, target, questId, dungeonId } = useLocalSearchParams<{ exercise: ExerciseId; target: string; questId?: string; dungeonId?: string }>();
  const goal = Number(target ?? 10);
  const [perm, requestPerm] = useCameraPermissions();
  const counter = useMemo(() => new RepCounter(exercise ?? 'pushup'), [exercise]);
  const { completeQuest } = useSession();

  const [ready, setReady] = useState(false);
  const [reps, setReps] = useState(0);
  const [rejected, setRejected] = useState(0);
  const [hint, setHint] = useState<string>('Positioniere dich so, dass dein ganzer Körper im Bild ist.');
  const [scores, setScores] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    if (perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [perm, requestPerm]);

  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const finish = useCallback(
    async (finalScores: number[]) => {
      if (doneRef.current) return;
      doneRef.current = true;
      setFinished(true);
      const score = Math.round(finalScores.reduce((a, b) => a + b, 0) / Math.max(1, finalScores.length));
      if (dungeonId) {
        DUNGEON_RESULT.current = { dungeonId, exercise: exercise as ExerciseId, reps: goal, score };
      } else if (questId) {
        const q = DAILY_QUESTS.find((x) => x.id === questId);
        if (q) await completeQuest(q, goal, score);
      }
    },
    [completeQuest, dungeonId, exercise, goal, questId],
  );

  const onMessage = (e: WebViewMessageEvent) => {
    if (doneRef.current) return;
    let msg: { type: string; frame?: never; message?: string; t?: number };
    try {
      msg = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (msg.type === 'ready') setReady(true);
    else if (msg.type === 'error') setError(msg.message ?? 'Kamera oder Pose-Erkennung nicht verfügbar');
    else if (msg.type === 'pose' && msg.frame) {
      const m = measure(exercise ?? 'pushup', msg.frame);
      if (!m) {
        setHint('Ich sehe dich nicht komplett. Weiter weg stellen oder seitlich zur Kamera drehen.');
        return;
      }
      const ev = counter.update(m, msg.t ?? Date.now());
      if (ev) {
        if (ev.valid) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          const next = [...scores, ev.score];
          setScores(next);
          setReps(counter.validReps);
          setHint(`Saubere Wiederholung (${ev.score} Punkte)`);
          if (counter.validReps >= goal) finish(next);
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          setRejected(counter.invalidReps);
          setHint(`Zählt nicht: ${ev.issues.join(', ')}`);
        }
      }
    }
  };

  if (!exercise) return null;
  if (!perm?.granted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16, justifyContent: 'center' }}>
        <SystemWindow title="Kamera">
          <Text style={{ color: colors.text, marginBottom: 12 }}>
            Für die Technik-Prüfung braucht die App die Frontkamera. Das Video wird nur auf deinem Handy ausgewertet und nie gespeichert oder hochgeladen.
          </Text>
          <SystemButton label="Kamera erlauben" onPress={requestPerm} />
        </SystemWindow>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <View style={{ flex: 1 }}>
        {!finished && (
          <WebView
            originWhitelist={['*']}
            source={{ html: POSE_HTML, baseUrl: 'https://localhost/' }}
            onMessage={onMessage}
            javaScriptEnabled
            mediaPlaybackRequiresUserAction={false}
            allowsInlineMediaPlayback
            mediaCapturePermissionGrantType="grant"
            style={{ flex: 1, backgroundColor: colors.bg }}
          />
        )}
        <View style={{ position: 'absolute', top: 8, left: 8, right: 8, gap: 8 }} pointerEvents="box-none">
          <SystemWindow title={`${TITLES[exercise]}: ${reps} / ${goal}`}>
            <Text style={{ color: error ? colors.danger : colors.text }}>
              {error ?? (finished ? `Geschafft! Technik-Score ${avg}/100` : ready ? hint : 'Kamera startet ...')}
            </Text>
            {rejected > 0 && !finished ? <Text style={{ color: colors.textDim, marginTop: 4 }}>Nicht gezählt: {rejected}</Text> : null}
          </SystemWindow>
        </View>
        <View style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
          <SystemButton label={finished ? 'Weiter' : 'Abbrechen'} onPress={() => router.back()} />
        </View>
      </View>
    </SafeAreaView>
  );
}
