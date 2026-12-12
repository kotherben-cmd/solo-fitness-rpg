import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { Field } from '../src/components/Field';
import { colors } from '../src/theme/colors';
import { supabase } from '../src/lib/supabase';
import { useSession } from '../src/state/session';
import { DUNGEON_RESULT } from '../src/state/dungeonBridge';
import { distanceM, ENTER_RADIUS_M, gateById, MIN_LEVEL } from '../src/game/dungeons';
import { RARITY_COLOR, RARITY_LABEL, rollItem, ItemDraft } from '../src/game/loot';
import { IGNORE_DISTANCE_KEY } from '../src/lib/settings';

const TITLE = { pushup: 'Liegestütze', squat: 'Kniebeugen', situp: 'Sit-ups' } as const;
type Member = { user_id: string; done: boolean; username?: string };

export default function Dungeon() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const gate = id ? gateById(id) : null;
  const { profile, session, grantXp, grantLoot, completedToday } = useSession();
  const [done, setDone] = useState<Record<string, number>>({});
  const [dist, setDist] = useState<number | null>(null);
  const [ignoreDistance, setIgnoreDistance] = useState(false);
  const [alreadyCleared, setAlreadyCleared] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [loot, setLoot] = useState<ItemDraft | null>(null);
  const [party, setParty] = useState<{ id: string; code: string } | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const claimed = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(IGNORE_DISTANCE_KEY).then((v) => setIgnoreDistance(v === '1'));
    (async () => {
      if (!gate) return;
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return;
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setDist(distanceM(p.coords.latitude, p.coords.longitude, gate.lat, gate.lng));
    })();
    if (gate && session) {
      // A gate can be cleared once per day.
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      supabase
        .from('dungeon_runs')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', session.user.id)
        .eq('gate_id', gate.id)
        .gte('completed_at', since.toISOString())
        .then(({ count }) => setAlreadyCleared((count ?? 0) > 0));
    }
  }, [gate, session]);

  // pick up the result of a camera exercise started from this screen
  useFocusEffect(
    useCallback(() => {
      const r = DUNGEON_RESULT.current;
      if (r && gate && r.dungeonId === gate.id) {
        setDone((d) => ({ ...d, [r.exercise]: r.score }));
        DUNGEON_RESULT.current = null;
      }
    }, [gate]),
  );

  const refreshParty = useCallback(async (pid: string) => {
    const { data } = await supabase.from('raid_members').select('user_id, done').eq('party_id', pid);
    const rows = (data ?? []) as Member[];
    const ids = rows.map((r) => r.user_id);
    const { data: names } = await supabase.from('public_profiles').select('id, username').in('id', ids);
    const map = new Map((names ?? []).map((n: { id: string; username: string }) => [n.id, n.username]));
    setMembers(rows.map((r) => ({ ...r, username: map.get(r.user_id) })));
  }, []);

  useEffect(() => {
    if (!party) return;
    refreshParty(party.id);
    const t = setInterval(() => refreshParty(party.id), 4000);
    return () => clearInterval(t);
  }, [party, refreshParty]);

  if (!gate || !profile || !session) return null;

  const levelOk = profile.level >= MIN_LEVEL[gate.rank];
  const near = ignoreDistance || (dist != null && dist <= ENTER_RADIUS_M);
  const allDone = gate.requirements.every((r) => done[r.exercise] != null);
  const avgScore = allDone ? Math.round(Object.values(done).reduce((a, b) => a + b, 0) / Object.values(done).length) : 0;
  const partySize = Math.max(1, members.length);

  const createParty = async () => {
    const code = Math.random().toString(36).slice(2, 8).toUpperCase();
    const { data, error } = await supabase.from('raid_parties').insert({ code, host: session.user.id, gate_id: gate.id, gate_rank: gate.rank }).select('id, code').single();
    if (error || !data) return setMsg(error?.message ?? 'Party konnte nicht erstellt werden');
    await supabase.from('raid_members').insert({ party_id: data.id, user_id: session.user.id });
    setParty(data);
  };
  const joinParty = async () => {
    const { data, error } = await supabase.rpc('join_party', { p_code: joinCode.trim() });
    if (error) return setMsg(error.message);
    setParty({ id: data as string, code: joinCode.trim().toUpperCase() });
  };

  const claim = async () => {
    if (claimed.current) return;
    claimed.current = true;
    const { error } = await supabase.from('dungeon_runs').insert({ user_id: session.user.id, gate_id: gate.id, gate_rank: gate.rank, avg_score: avgScore, party_size: partySize });
    if (error) {
      claimed.current = false;
      return setMsg(error.message);
    }
    if (party) await supabase.from('raid_members').update({ done: true }).eq('party_id', party.id).eq('user_id', session.user.id);
    const bonusXp = Math.round(gate.xp * (1 + (partySize - 1) * 0.25) * (0.7 + avgScore / 333));
    await grantXp(bonusXp);
    const drop = rollItem(gate.rank, Math.random, partySize);
    await grantLoot(drop);
    setLoot(drop);
    setMsg(`Dungeon abgeschlossen! +${bonusXp} XP`);
    setAlreadyCleared(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title={`${gate.rank}-Rang Dungeon`}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{gate.name}</Text>
          <Text style={{ color: colors.textDim, marginTop: 4 }}>
            Empfohlen ab Level {MIN_LEVEL[gate.rank]} · Belohnung {gate.xp} XP und ein Item
          </Text>
          <Text style={{ color: near ? colors.success : colors.danger, marginTop: 4 }}>
            {ignoreDistance ? 'Entfernungs-Check aus (Testmodus)' : dist == null ? 'Standort wird bestimmt ...' : near ? `Du bist am Tor (${Math.round(dist)} m)` : `Zu weit weg: ${Math.round(dist)} m (max. ${ENTER_RADIUS_M} m)`}
          </Text>
          {!levelOk ? <Text style={{ color: colors.gold, marginTop: 4 }}>Dein Level ist niedrig. Der Dungeon ist trotzdem betretbar, aber hart.</Text> : null}
        </SystemWindow>

        <SystemWindow title="Prüfungen">
          {gate.requirements.map((r) => (
            <View key={r.exercise} style={{ marginBottom: 12 }}>
              <Text style={{ color: colors.text, marginBottom: 6 }}>
                {TITLE[r.exercise]}: {r.reps} saubere Wiederholungen {done[r.exercise] != null ? `(erledigt, Technik ${done[r.exercise]})` : ''}
              </Text>
              <SystemButton
                label={done[r.exercise] != null ? 'Erledigt' : 'Kamera starten'}
                disabled={done[r.exercise] != null || !near || alreadyCleared}
                onPress={() => router.push({ pathname: '/exercise', params: { exercise: r.exercise, target: String(r.reps), dungeonId: gate.id } })}
              />
            </View>
          ))}
          <SystemButton label={alreadyCleared ? 'Heute schon abgeschlossen' : 'Dungeon abschließen'} disabled={!allDone || alreadyCleared} onPress={claim} />
          {completedToday.size === 0 ? <Text style={{ color: colors.textDim, marginTop: 8 }}>Tipp: Erledige auch deine täglichen Quests.</Text> : null}
        </SystemWindow>

        <SystemWindow title="Raid mit Freunden">
          {party ? (
            <>
              <Text style={{ color: colors.text }}>Party-Code: {party.code}</Text>
              {members.map((m) => (
                <Text key={m.user_id} style={{ color: m.done ? colors.success : colors.textDim }}>
                  {m.username ?? 'Spieler'} {m.done ? '(fertig)' : ''}
                </Text>
              ))}
              <Text style={{ color: colors.textDim, marginTop: 6 }}>Mehr Spieler erhöhen XP (+25 % je Spieler) und die Chance auf seltene Items. Jeder löst seine Prüfungen selbst.</Text>
            </>
          ) : (
            <>
              <SystemButton label="Party erstellen" onPress={createParty} />
              <View style={{ height: 12 }} />
              <Field label="Party-Code eines Freundes" value={joinCode} onChangeText={setJoinCode} autoCapitalize="characters" />
              <SystemButton label="Beitreten" onPress={joinParty} disabled={joinCode.trim().length < 4} />
            </>
          )}
        </SystemWindow>

        {msg ? <Text style={{ color: colors.accent }}>{msg}</Text> : null}
        {loot ? (
          <SystemWindow title="Beute">
            <Text style={{ color: RARITY_COLOR[loot.rarity], fontSize: 18, fontWeight: '800' }}>{loot.name}</Text>
            <Text style={{ color: colors.textDim }}>{RARITY_LABEL[loot.rarity]} · {Object.entries(loot.bonuses).map(([k, v]) => `+${v} ${k}`).join(', ')}</Text>
          </SystemWindow>
        ) : null}
        <SystemButton label="Zurück zur Karte" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
