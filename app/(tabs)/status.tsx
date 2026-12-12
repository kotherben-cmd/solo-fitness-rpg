import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { StatBar } from '../../src/components/StatBar';
import { colors } from '../../src/theme/colors';
import { useSession } from '../../src/state/session';
import { xpForNextLevel, Rank } from '../../src/game/levels';
import { DAILY_QUESTS } from '../../src/game/quests';
import { jobFor, titleFor, SKILLS, vitalsFor } from '../../src/game/system';
import type { StatKey } from '../../src/game/quests';

const STATS: [StatKey, string][] = [
  ['strength', 'STÄRKE'],
  ['endurance', 'AUSDAUER'],
  ['agility', 'AGILITÄT'],
  ['vitality', 'VITALITÄT'],
];

export default function Status() {
  const router = useRouter();
  const { profile, effective, items, kcalToday, penaltyToday, completedToday, spendPoint } = useSession();
  const [err, setErr] = useState<string | null>(null);
  if (!profile) return null;
  const need = xpForNextLevel(profile.level);
  const v = vitalsFor(effective, completedToday.size, kcalToday);
  const points = profile.stat_points ?? 0;
  const bonus = (k: StatKey) => effective[k] - profile[k];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {penaltyToday > 0 ? (
          <SystemWindow title="[ Strafzone ]">
            <Text style={{ color: colors.danger, textAlign: 'center' }}>Du hast gestern keine Quest geschafft: -{penaltyToday} XP.</Text>
          </SystemWindow>
        ) : null}
        <SystemWindow title="Status-Fenster">
          <Text style={{ color: colors.textDim, fontSize: 12 }}>NAME: {profile.username.toUpperCase()}</Text>
          <Text style={{ color: colors.textDim, fontSize: 12 }}>TITEL: {titleFor(profile.level).toUpperCase()}</Text>
          <Text style={{ color: colors.textDim, fontSize: 12, marginBottom: 12 }}>JOB: {jobFor(profile.level).toUpperCase()}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>Level {profile.level}</Text>
            <Text style={{ color: colors.rank[profile.rank as Rank], fontSize: 22, fontWeight: '800' }}>Rang {profile.rank}</Text>
          </View>
          <StatBar label={`LEBEN ${v.hp}/${v.hpMax}`} value={v.hp} max={v.hpMax} color={colors.accent} />
          <StatBar label={`ENERGIE ${v.mp}/${v.mpMax}`} value={v.mp} max={v.mpMax} color={colors.violet} />
          <StatBar label="MÜDIGKEIT" value={v.fatigue} max={100} color="#FF8A3C" />
          <StatBar label={`XP ${profile.xp} / ${need}`} value={profile.xp} max={need} color={colors.gold} />
          <Text style={{ color: colors.textDim, fontSize: 12 }}>
            Heute: {completedToday.size}/{DAILY_QUESTS.length} Quests · {Math.round(kcalToday)} kcal aus Übungen
          </Text>
        </SystemWindow>
        <SystemWindow title={`Attribute · Freie Punkte: ${points}`}>
          {STATS.map(([k, name]) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <StatBar label={`${name}${bonus(k) ? ` (+${bonus(k)} Ausrüstung)` : ''}`} value={effective[k]} max={100} />
              </View>
              {points > 0 ? (
                <Pressable
                  accessibilityLabel={`${name} erhöhen`}
                  onPress={async () => setErr(await spendPoint(k))}
                  style={{ width: 44, height: 44, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}
                >
                  <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '800' }}>+</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
          {points > 0 ? <Text style={{ color: colors.gold, textAlign: 'center' }}>Du hast {points} freie Statuspunkte zum Verteilen.</Text> : null}
          {err ? <Text style={{ color: colors.danger, marginTop: 6 }}>{err}</Text> : null}
        </SystemWindow>
        <SystemWindow title="Skills">
          {SKILLS.map((s) => {
            const open = profile.level >= s.level;
            return (
              <View key={s.name} style={{ marginBottom: 10, opacity: open ? 1 : 0.4 }}>
                <Text style={{ color: open ? colors.accent : colors.textDim, fontWeight: '800' }}>
                  {open ? s.name : `??? (ab Level ${s.level})`}
                </Text>
                {open ? <Text style={{ color: colors.textDim, fontSize: 12 }}>{s.text}</Text> : null}
              </View>
            );
          })}
        </SystemWindow>
        <SystemButton label={`Inventar (${items.length}, ${items.filter((i) => i.equipped).length} angelegt)`} onPress={() => router.push('/inventory')} />
      </ScrollView>
    </SafeAreaView>
  );
}
