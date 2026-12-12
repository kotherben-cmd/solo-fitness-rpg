import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { RANKS, MIN_LEVEL } from '../../src/game/dungeons';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { Field } from '../../src/components/Field';
import { colors } from '../../src/theme/colors';
import { supabase } from '../../src/lib/supabase';
import { useSession } from '../../src/state/session';

type Pub = { id: string; username: string; level: number; xp: number; rank: string };
type Friendship = { id: number; requester: string; addressee: string; status: string };

const sortBoard = (a: Pub, b: Pub) => b.level - a.level || b.xp - a.xp;

export default function Friends() {
  const { session, profile } = useSession();
  const router = useRouter();
  const [searching, setSearching] = useState<string | null>(null);
  const matchmake = async (rank: string) => {
    setSearching(rank);
    setMsg(null);
    const { data, error } = await supabase.rpc('match_party', { p_rank: rank });
    setSearching(null);
    if (error) return setMsg(error.message);
    const d = data as { id: string; gate_id: string };
    router.push({ pathname: '/dungeon', params: { id: d.gate_id, party: d.id } });
  };
  const uid = session?.user.id ?? '';
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [rels, setRels] = useState<Friendship[]>([]);
  const [people, setPeople] = useState<Record<string, Pub>>({});
  const [global, setGlobal] = useState<Pub[]>([]);

  const load = useCallback(async () => {
    const { data: f } = await supabase.from('friendships').select('*');
    const list = (f ?? []) as Friendship[];
    setRels(list);
    const ids = Array.from(new Set([uid, ...list.flatMap((r) => [r.requester, r.addressee])]));
    const { data: pubs } = await supabase.from('public_profiles').select('id, username, level, xp, rank').in('id', ids);
    setPeople(Object.fromEntries(((pubs ?? []) as Pub[]).map((p) => [p.id, p])));
    const { data: top } = await supabase.from('public_profiles').select('id, username, level, xp, rank').order('level', { ascending: false }).order('xp', { ascending: false }).limit(20);
    setGlobal((top ?? []) as Pub[]);
  }, [uid]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const sendRequest = async () => {
    setMsg(null);
    const { data } = await supabase.from('public_profiles').select('id').eq('username', name.trim()).maybeSingle();
    if (!data) return setMsg('Spieler nicht gefunden.');
    if (data.id === uid) return setMsg('Das bist du selbst.');
    const { error } = await supabase.from('friendships').insert({ requester: uid, addressee: data.id });
    setMsg(error ? (error.code === '23505' ? 'Anfrage existiert schon.' : error.message) : 'Anfrage gesendet.');
    setName('');
    load();
  };
  const accept = async (r: Friendship) => {
    await supabase.from('friendships').update({ status: 'accepted' }).eq('id', r.id);
    load();
  };
  const remove = async (r: Friendship) => {
    await supabase.from('friendships').delete().eq('id', r.id);
    load();
  };

  const other = (r: Friendship) => people[r.requester === uid ? r.addressee : r.requester];
  const incoming = rels.filter((r) => r.status === 'pending' && r.addressee === uid);
  const friends = rels.filter((r) => r.status === 'accepted');
  const board = [people[uid], ...friends.map(other)].filter(Boolean).sort(sortBoard);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <SystemWindow title="Riss-Raid mit Fremden">
          <Text style={{ color: colors.textDim, fontSize: 13, marginBottom: 8 }}>Tritt der Warteschlange deines Rangs bei. Du landest in einer Lobby mit bis zu 4 Spielern, kämpfst live zusammen und teilst dir den Bonus.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {RANKS.map((r) => (
              <View key={r} style={{ width: '30%' }}>
                <SystemButton label={searching === r ? '...' : `Rang ${r}`} disabled={!!searching || (profile?.level ?? 1) < MIN_LEVEL[r]} onPress={() => matchmake(r)} />
              </View>
            ))}
          </View>
        </SystemWindow>
        <SystemWindow title="Freund hinzufügen">
          <Field label="Spielername" value={name} onChangeText={setName} />
          <SystemButton label="Anfrage senden" onPress={sendRequest} disabled={name.trim().length < 3} />
          {msg ? <Text style={{ color: colors.accent, marginTop: 8 }}>{msg}</Text> : null}
        </SystemWindow>
        {incoming.length > 0 ? (
          <SystemWindow title="Anfragen">
            {incoming.map((r) => (
              <View key={r.id} style={{ marginBottom: 8 }}>
                <Text style={{ color: colors.text, marginBottom: 6 }}>{people[r.requester]?.username ?? 'Spieler'} möchte dein Freund sein</Text>
                <SystemButton label="Annehmen" onPress={() => accept(r)} />
              </View>
            ))}
          </SystemWindow>
        ) : null}
        <SystemWindow title="Freunde-Rangliste">
          {board.map((p, i) => (
            <Text key={p.id} style={{ color: p.id === uid ? colors.gold : colors.text, marginBottom: 4 }}>
              {i + 1}. {p.username} · Level {p.level} · Rang {p.rank}
            </Text>
          ))}
          {friends.map((r) => (
            <Text key={r.id} onPress={() => remove(r)} style={{ color: colors.textDim, marginTop: 6, fontSize: 12 }}>
              {other(r)?.username} entfernen
            </Text>
          ))}
        </SystemWindow>
        <SystemWindow title="Weltrangliste (Top 20)">
          {global.map((p, i) => (
            <Text key={p.id} style={{ color: p.id === uid ? colors.gold : colors.text, marginBottom: 4 }}>
              {i + 1}. {p.username} · Level {p.level} · Rang {p.rank}
            </Text>
          ))}
        </SystemWindow>
      </ScrollView>
    </SafeAreaView>
  );
}
