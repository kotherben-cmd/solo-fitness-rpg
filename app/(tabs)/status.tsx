import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Polygon, Text as SvgText } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { SystemWindow } from '../../src/components/SystemWindow';
import { SystemButton } from '../../src/components/SystemButton';
import { StatBar } from '../../src/components/StatBar';
import { colors, fonts } from '../../src/theme/colors';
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
  const { profile, effective, items, kcalToday, penaltyToday, completedToday, spendPoint, streak, weekDays, totalQuests } = useSession();
  const [err, setErr] = useState<string | null>(null);
  if (!profile) return null;
  const need = xpForNextLevel(profile.level);
  const v = vitalsFor(effective, completedToday.size, kcalToday);
  const points = profile.stat_points ?? 0;
  const bonus = (k: StatKey) => effective[k] - profile[k];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {penaltyToday > 0 ? (
          <SystemWindow title="[ Strafzone ]">
            <Text style={{ color: colors.danger, textAlign: 'center' }}>Du hast gestern keine Quest geschafft: -{penaltyToday} XP.</Text>
          </SystemWindow>
        ) : null}
        <SystemWindow title="Status-Fenster">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <Svg width={84} height={92} viewBox="0 0 84 92">
              <Polygon points="42,3 78,23 78,69 42,89 6,69 6,23" fill="rgba(47,208,255,0.10)" stroke={colors.border} strokeWidth={2} strokeLinejoin="round" />
              <Polygon points="42,19 64,31 64,61 42,73 20,61 20,31" fill="none" stroke={colors.violet} strokeWidth={1.6} strokeLinejoin="round" />
              <SvgText x="42" y="53" textAnchor="middle" fontSize="22" fontWeight="bold" fill={colors.accent}>{profile.level}</SvgText>
            </Svg>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textDim, fontSize: 13, fontFamily: fonts.body }}>NAME: {profile.username.toUpperCase()}</Text>
              <Text style={{ color: colors.textDim, fontSize: 13, fontFamily: fonts.body }}>TITEL: {titleFor(profile.level).toUpperCase()}</Text>
              <Text style={{ color: colors.textDim, fontSize: 13, fontFamily: fonts.body }}>JOB: {jobFor(profile.level).toUpperCase()}</Text>
              <Text style={{ color: colors.gold, fontSize: 13, fontFamily: fonts.body, marginTop: 2 }}>GOLD: {profile.gold ?? 0}</Text>
              <Text style={{ color: colors.gold, fontSize: 13, fontFamily: fonts.body }}>SERIE: {streak} {streak === 1 ? 'TAG' : 'TAGE'}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
            {(['E', 'D', 'C', 'B', 'A', 'S'] as Rank[]).map((r) => (
              <View key={r} style={{ width: 40, paddingVertical: 4, alignItems: 'center', borderWidth: 1.5, borderColor: r === profile.rank ? colors.rank[r] : colors.borderDim, backgroundColor: r === profile.rank ? 'rgba(47,208,255,0.12)' : 'transparent' }}>
                <Text style={{ color: r === profile.rank ? colors.rank[r] : colors.textDim, fontFamily: fonts.display, fontSize: 13 }}>{r}</Text>
              </View>
            ))}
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
        <SystemWindow title="Diese Woche">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {weekDays.map((on, i) => {
              const d = new Date(Date.now() - (6 - i) * 86400000);
              return (
                <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 34, height: 34, borderWidth: 1.5, borderColor: on ? colors.success : colors.borderDim, backgroundColor: on ? 'rgba(46,230,166,0.18)' : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: on ? colors.success : colors.textDim, fontFamily: fonts.display, fontSize: 12 }}>{on ? '✓' : ''}</Text>
                  </View>
                  <Text style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 12 }}>{['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()]}</Text>
                </View>
              );
            })}
          </View>
        </SystemWindow>
        <SystemWindow title="Erfolge">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {[
              { name: 'Erste Quest', on: totalQuests > 0 },
              { name: '3 Tage Serie', on: streak >= 3 },
              { name: '7 Tage Serie', on: streak >= 7 },
              { name: 'Level 5', on: profile.level >= 5 },
              { name: 'Level 10', on: profile.level >= 10 },
              { name: 'Sammler (5 Items)', on: items.length >= 5 },
            ].map((a) => (
              <View key={a.name} style={{ width: '30%', alignItems: 'center', opacity: a.on ? 1 : 0.35, gap: 4 }}>
                <Svg width={40} height={44} viewBox="0 0 40 44">
                  <Polygon points="20,2 37,11 37,33 20,42 3,33 3,11" fill={a.on ? 'rgba(255,200,87,0.15)' : 'none'} stroke={a.on ? colors.gold : colors.borderDim} strokeWidth={2} strokeLinejoin="round" />
                </Svg>
                <Text style={{ color: a.on ? colors.gold : colors.textDim, fontFamily: fonts.body, fontSize: 12, textAlign: 'center' }}>{a.name}</Text>
              </View>
            ))}
          </View>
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
        <SystemButton label="Nachtmarkt" onPress={() => router.push('/market')} />
        <SystemButton label={`Ausrüstung öffnen (${items.length}, ${items.filter((i) => i.equipped).length} angelegt)`} onPress={() => router.push('/(tabs)/inventory')} />
      </ScrollView>
    </SafeAreaView>
  );
}
