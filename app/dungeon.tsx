import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Model3D } from '../src/components/ItemViewer3D';
import { SystemWindow } from '../src/components/SystemWindow';
import { SystemButton } from '../src/components/SystemButton';
import { StatBar } from '../src/components/StatBar';
import { ItemAura } from '../src/components/ItemAura';
import { Field } from '../src/components/Field';
import { colors, fonts } from '../src/theme/colors';
import { supabase } from '../src/lib/supabase';
import { useSession } from '../src/state/session';
import { DUNGEON_RESULT } from '../src/state/dungeonBridge';
import { distanceM, ENERGY_COST, ENTER_RADIUS_M, gateById, isRift, MAX_ENERGY, MIN_LEVEL } from '../src/game/dungeons';
import { Item, ItemDraft, RARITY_COLOR, RARITY_LABEL, STAT_LABEL } from '../src/game/loot';
import { itemInfo } from '../src/game/itemCatalog';
import { IGNORE_DISTANCE_KEY } from '../src/lib/settings';

const TITLE = { pushup: 'Liegestütze', squat: 'Kniebeugen', situp: 'Sit-ups' } as const;
type Member = { user_id: string; done: boolean; ready: boolean; progress: number; username?: string };
type Party = { id: string; code: string; host: string; status: string };
type Result = ItemDraft & { xp: number; energy_cost?: number; party_size?: number };

const rating = (s: number) => (s >= 85 ? 'S' : s >= 70 ? 'A' : s >= 50 ? 'B' : 'C');

/** Dungeon in the style of a gate raid: lobby (solo / friends / strangers), waves + boss driven by real exercises, result screen. */
export default function Dungeon() {
  const router = useRouter();
  const { id, party: partyParam } = useLocalSearchParams<{ id: string; party?: string }>();
  const gate = id ? gateById(id) : null;
  const rift = !!id && isRift(id);
  const { profile, session, claimDungeon } = useSession();
  const uid = session?.user.id ?? '';
  const [done, setDone] = useState<Record<string, number>>({});
  const [dist, setDist] = useState<number | null>(null);
  const [ignoreDistance, setIgnoreDistance] = useState(false);
  const [alreadyCleared, setAlreadyCleared] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [party, setParty] = useState<Party | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [solo, setSolo] = useState(false);
  const [energy, setEnergy] = useState<number | null>(null);
  const [joinCode, setJoinCode] = useState('');
  const claimed = useRef(false);

  const loadEnergy = useCallback(async () => {
    const { data } = await supabase.rpc('dungeon_energy');
    if (typeof data === 'number') setEnergy(data);
  }, []);

  useEffect(() => {
    loadEnergy();
    AsyncStorage.getItem(IGNORE_DISTANCE_KEY).then((v) => setIgnoreDistance(v === '1'));
    (async () => {
      if (!gate || rift) return;
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return;
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setDist(distanceM(p.coords.latitude, p.coords.longitude, gate.lat, gate.lng));
    })();
    if (gate && session) {
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      supabase.from('dungeon_runs').select('id', { count: 'exact', head: true }).eq('user_id', session.user.id).eq('gate_id', gate.id).gte('completed_at', since.toISOString()).then(({ count }) => setAlreadyCleared((count ?? 0) > 0));
    }
  }, [gate, rift, session, loadEnergy]);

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
    const { data: p } = await supabase.from('raid_parties').select('id, code, host, status').eq('id', pid).maybeSingle();
    if (p) setParty(p as Party);
    const { data } = await supabase.from('raid_members').select('user_id, done, ready, progress').eq('party_id', pid);
    const rows = (data ?? []) as Member[];
    const { data: names } = await supabase.from('public_profiles').select('id, username').in('id', rows.map((r) => r.user_id));
    const map = new Map((names ?? []).map((n: { id: string; username: string }) => [n.id, n.username]));
    setMembers(rows.map((r) => ({ ...r, username: map.get(r.user_id) })));
  }, []);

  // join a lobby handed over from matchmaking
  useEffect(() => {
    if (partyParam) refreshParty(partyParam);
  }, [partyParam, refreshParty]);

  // live updates via Supabase Realtime, with a slow poll as safety net
  useEffect(() => {
    if (!party?.id) return;
    const pid = party.id;
    const ch = supabase
      .channel(`raid-${pid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'raid_members', filter: `party_id=eq.${pid}` }, () => refreshParty(pid))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'raid_parties', filter: `id=eq.${pid}` }, () => refreshParty(pid))
      .subscribe();
    const t = setInterval(() => refreshParty(pid), 8000);
    return () => {
      clearInterval(t);
      supabase.removeChannel(ch);
    };
  }, [party?.id, refreshParty]);

  if (!gate || !profile || !session) return null;

  const cost = ENERGY_COST[gate.rank];
  const near = rift || ignoreDistance || (dist != null && dist <= ENTER_RADIUS_M);
  const waves = gate.requirements;
  const doneCount = waves.filter((r) => done[r.exercise] != null).length;
  const allDone = doneCount === waves.length;
  const avgScore = allDone ? Math.round(Object.values(done).reduce((a, b) => a + b, 0) / Object.values(done).length) : 0;
  const me = members.find((m) => m.user_id === uid);
  const isHost = party?.host === uid;
  const canFight = (!party && solo) || party?.status === 'running';
  const noEnergy = energy != null && energy < cost;

  const createParty = async (isPublic: boolean) => {
    const { data, error } = await supabase.rpc('create_party', { p_gate: gate.id, p_rank: gate.rank, p_public: isPublic });
    if (error) return setMsg(error.message);
    await refreshParty((data as { id: string }).id);
  };
  const joinParty = async () => {
    const { data, error } = await supabase.rpc('join_party', { p_code: joinCode.trim() });
    if (error) return setMsg(error.message);
    await refreshParty(data as string);
  };
  const setReady = async (r: boolean) => {
    if (!party) return;
    await supabase.rpc('set_ready', { p_party: party.id, p_ready: r });
    refreshParty(party.id);
  };
  const start = async () => {
    if (!party) return;
    const { error } = await supabase.rpc('start_party', { p_party: party.id });
    if (error) setMsg(error.message);
    refreshParty(party.id);
  };
  const report = (count: number) => {
    if (party) supabase.rpc('report_progress', { p_party: party.id, p: Math.round((count / waves.length) * 90) });
  };
  const startWave = (r: (typeof waves)[number], idx: number) => {
    report(idx);
    router.push({ pathname: '/exercise', params: { exercise: r.exercise, target: String(r.reps), dungeonId: gate.id } });
  };

  const claim = async () => {
    if (claimed.current) return;
    claimed.current = true;
    const res = await claimDungeon(gate.id, gate.rank, avgScore, party?.id ?? null);
    if (res.error || !res.drop) {
      claimed.current = false;
      return setMsg(res.error ?? 'Fehler beim Abschließen');
    }
    setResult(res.drop as Result);
    setAlreadyCleared(true);
    loadEnergy();
    if (party) refreshParty(party.id);
  };

  const bossIdx = waves.length - 1;
  const bossHp = Math.round(((waves.length - doneCount) / waves.length) * 100);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title={`${gate.rank}-Rang ${rift ? 'Riss' : 'Tor'}`}>
          <Model3D modelKey="portal" color={colors.rank[gate.rank as keyof typeof colors.rank] ?? '#5CE1FF'} tier={Math.min(4, ['E', 'D', 'C', 'B', 'A', 'S'].indexOf(gate.rank as string) + 1)} height={190} />
          <Text style={{ color: colors.text, fontSize: 20, fontFamily: fonts.display }}>{gate.name}</Text>
          <Text style={{ color: colors.textDim, marginTop: 4, fontFamily: fonts.body, fontSize: 15 }}>
            Empfohlen ab Level {MIN_LEVEL[gate.rank]} · {gate.xp} XP, Gold und Beute · {waves.length - 1} Wellen + Boss
          </Text>
          <Text style={{ color: noEnergy ? colors.danger : colors.accent, marginTop: 6, fontFamily: fonts.body, fontSize: 15 }}>
            ENERGIE {energy ?? '…'}/{MAX_ENERGY} · Kosten {cost} (+1 alle 2 Std.)
          </Text>
          {!rift ? (
            <Text style={{ color: near ? colors.success : colors.danger, marginTop: 4, fontFamily: fonts.body, fontSize: 15 }}>
              {ignoreDistance ? 'Entfernungs-Check aus (Testmodus)' : dist == null ? 'Standort wird bestimmt ...' : near ? `Du bist am Tor (${Math.round(dist)} m)` : `Zu weit weg: ${Math.round(dist)} m (max. ${ENTER_RADIUS_M} m)`}
            </Text>
          ) : null}
        </SystemWindow>

        {!party && !solo && !result ? (
          <SystemWindow title="Lobby">
            <SystemButton label="Solo kämpfen" onPress={() => setSolo(true)} />
            <View style={{ height: 10 }} />
            <SystemButton label="Party erstellen (Freunde)" onPress={() => createParty(false)} />
            {!rift ? (
              <>
                <View style={{ height: 10 }} />
                <SystemButton label="Offene Party (Fremde)" onPress={() => createParty(true)} />
              </>
            ) : null}
            <View style={{ height: 12 }} />
            <Field label="Party-Code" value={joinCode} onChangeText={setJoinCode} autoCapitalize="characters" />
            <SystemButton label="Mit Code beitreten" onPress={joinParty} disabled={joinCode.trim().length < 4} />
          </SystemWindow>
        ) : null}

        {party ? (
          <SystemWindow title={`Party · Code ${party.code}`}>
            {members.map((m) => (
              <View key={m.user_id} style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text numberOfLines={1} style={{ color: m.user_id === uid ? colors.gold : colors.text, fontFamily: fonts.body, fontSize: 15, flex: 1, paddingRight: 8 }}>
                    {m.username ?? 'Spieler'}{m.user_id === party.host ? ' (Gastgeber)' : ''}
                  </Text>
                  <Text style={{ color: m.done ? colors.success : m.ready || m.user_id === party.host ? colors.accent : colors.textDim, fontFamily: fonts.body, fontSize: 14 }}>
                    {m.done ? 'FERTIG' : party.status === 'running' ? `${m.progress} %` : m.ready || m.user_id === party.host ? 'BEREIT' : 'WARTET'}
                  </Text>
                </View>
                {party.status === 'running' ? <StatBar label="" value={m.progress} max={100} color={m.done ? colors.success : colors.accent} /> : null}
              </View>
            ))}
            <Text style={{ color: colors.textDim, fontSize: 13, fontFamily: fonts.body }}>
              {party.status === 'lobby' ? 'Lobby: Alle bestätigen "Bereit", dann startet der Gastgeber.' : `Raid läuft: +25 % XP je Spieler und bessere Beute-Chancen (${members.length} Spieler).`}
            </Text>
            {party.status === 'lobby' ? (
              <View style={{ marginTop: 10 }}>
                {isHost ? <SystemButton label={`Raid starten (${members.length}/4)`} onPress={start} /> : <SystemButton label={me?.ready ? 'Bereit zurücknehmen' : 'Bereit'} onPress={() => setReady(!me?.ready)} />}
              </View>
            ) : null}
          </SystemWindow>
        ) : null}

        {canFight && !result ? (
          <SystemWindow title="Kampf">
            <Text style={{ color: colors.danger, fontFamily: fonts.display, fontSize: 12, letterSpacing: 2, marginBottom: 4 }}>BOSS-LEBEN</Text>
            <StatBar label={`${bossHp} %`} value={bossHp} max={100} color={colors.danger} />
            {waves.map((r, i) => {
              const isBoss = i === bossIdx;
              const d = done[r.exercise] != null;
              return (
                <View key={r.exercise} style={{ marginBottom: 12 }}>
                  <Text style={{ color: isBoss ? colors.danger : colors.text, fontFamily: fonts.body, fontSize: 16, marginBottom: 6 }}>
                    {isBoss ? 'BOSS' : `WELLE ${i + 1}`}: {TITLE[r.exercise]} · {r.reps} saubere Wiederholungen {d ? `✓ (Technik ${done[r.exercise]})` : ''}
                  </Text>
                  <SystemButton
                    label={d ? 'Besiegt' : isBoss ? 'Boss angreifen (Kamera)' : 'Welle starten (Kamera)'}
                    disabled={d || !near || alreadyCleared || noEnergy || (i > 0 && done[waves[i - 1].exercise] == null)}
                    onPress={() => startWave(r, i)}
                  />
                </View>
              );
            })}
            <SystemButton label={alreadyCleared ? 'Heute schon abgeschlossen' : noEnergy ? 'Nicht genug Energie' : 'Belohnung abholen'} disabled={!allDone || alreadyCleared || noEnergy} onPress={claim} />
          </SystemWindow>
        ) : null}

        {msg ? <Text style={{ color: colors.accent, fontFamily: fonts.body }}>{msg}</Text> : null}

        {result ? (
          <SystemWindow title="[ Ergebnis ]">
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: colors.gold, fontFamily: fonts.display, fontSize: 44 }}>{rating(avgScore)}</Text>
              <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14 }}>BEWERTUNG · Technik Ø {avgScore}</Text>
              <Text style={{ color: colors.text, fontFamily: fonts.body, fontSize: 17, marginTop: 8 }}>+{result.xp} XP · +{Math.floor(result.xp / 2)} Gold</Text>
              <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14 }}>Energie -{result.energy_cost ?? cost} · {result.party_size ?? 1} Spieler</Text>
              <ItemAura name={result.name} slot={result.slot} rarity={result.rarity} size={150} />
              <Text style={{ color: RARITY_COLOR[result.rarity], fontFamily: fonts.display, fontSize: 15, textAlign: 'center' }}>{itemInfo(result.name).name}</Text>
              <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 14, textAlign: 'center' }}>
                {RARITY_LABEL[result.rarity]} · {Object.entries(result.bonuses).map(([k, v]) => `+${v} ${STAT_LABEL[k as keyof typeof STAT_LABEL] ?? k}`).join(', ')}
              </Text>
            </View>
          </SystemWindow>
        ) : null}
        <SystemButton label="Zurück" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
