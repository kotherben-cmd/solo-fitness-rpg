import { ReactNode, useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Svg, { Defs, G, Line, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '../theme/colors';
import { Tilt } from './Tilt';

const CUT = 12;
/** Cut-corner tile frame with a coloured accent on two corners (like the reference). */
function Frame({ w, h, accent, children }: { w: number; h: number; accent: string; children?: ReactNode }) {
  const pts = `${CUT},1 ${w - CUT},1 ${w - 1},${CUT} ${w - 1},${h - CUT} ${w - CUT},${h - 1} ${CUT},${h - 1} 1,${h - CUT} 1,${CUT}`;
  return (
    <Svg width={w} height={h} style={{ position: 'absolute' }} pointerEvents="none">
      <Defs>
        <LinearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#1A3C86" stopOpacity="0.92" /><Stop offset="0.4" stopColor="#0E2158" stopOpacity="0.92" /><Stop offset="1" stopColor="#050C2A" stopOpacity="0.95" /></LinearGradient>
      </Defs>
      <Polygon points={pts} fill="url(#tf)" stroke="#2A6FC0" strokeOpacity={0.8} strokeWidth={1.2} strokeLinejoin="round" />
      <Line x1={CUT + 4} y1={2} x2={w - CUT - 4} y2={2} stroke="#E6FBFF" strokeOpacity={0.45} strokeWidth={1.1} strokeLinecap="round" />
      <Path d={`M${w - CUT - 18},1 L${w - CUT},1 L${w - 1},${CUT} L${w - 1},${CUT + 16}`} fill="none" stroke={accent} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
      <Path d={`M1,${h - CUT - 16} L1,${h - CUT} L${CUT},${h - 1} L${CUT + 18},${h - 1}`} fill="none" stroke={accent} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
      {children}
    </Svg>
  );
}

const ICONS: Record<string, string> = {
  bolt: 'M13 2 L5 13 H11 L10 22 L19 10 H13 Z',
  medal: 'M8 2 H16 L14 9 H10 Z M12 11 A5 5 0 1 0 12.01 11 Z',
  spark: 'M12 3 L14 10 L21 12 L14 14 L12 21 L10 14 L3 12 L10 10 Z',
  award: 'M12 3 A6 6 0 1 0 12.01 3 Z M8 14 L6 22 L12 19 L18 22 L16 14',
  flame: 'M12 2 C13 7 19 9 19 15 A7 7 0 0 1 5 15 C5 11 8 10 9 6 C10 8 11 8 12 2 Z',
  check: 'M4 12 L10 18 L20 6',
  trophy: 'M7 3 H17 V10 A5 5 0 0 1 7 10 Z M7 5 H3 C3 9 5 10 7 10 M17 5 H21 C21 9 19 10 17 10 M12 15 V19 M8 21 H16',
};

export function StatTile({ icon, label, value, accent, width, small }: { icon: keyof typeof ICONS; label: string; value: string | number; accent: string; width: number; small?: boolean }) {
  const h = 72;
  return (
    <Tilt style={{ width, height: h }} max={9}>
    <View style={{ width, height: h, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }}>
      <Frame w={width} h={h} accent={accent} />
      <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={20} height={20} viewBox="0 0 24 24"><Path d={ICONS[icon]} fill={icon === 'check' ? 'none' : accent} fillOpacity={0.9} stroke={accent} strokeWidth={icon === 'check' || icon === 'trophy' || icon === 'award' ? 2 : 1} strokeLinejoin="round" strokeLinecap="round" /></Svg>
      </View>
      <View style={{ flex: 1, marginLeft: 10, justifyContent: 'center' }}>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: colors.textDim, fontFamily: fonts.body, fontSize: 12, letterSpacing: 1.5, lineHeight: 16 }}>{label}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={{ color: '#fff', fontFamily: fonts.display, fontSize: small ? 15 : 19, lineHeight: small ? 22 : 26 }}>{value}</Text>
      </View>
    </View>
    </Tilt>
  );
}

export function Segmented({ options, value, onChange }: { options: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <View style={{ flexDirection: 'row', padding: 4, borderRadius: 16, borderWidth: 1, borderColor: colors.borderDim, backgroundColor: 'rgba(10,20,50,0.7)' }}>
      {options.map((o, i) => (
        <Pressable key={o} onPress={() => onChange(i)} style={{ flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center', backgroundColor: i === value ? '#1348B8' : 'transparent', shadowColor: colors.glow, shadowOpacity: i === value ? 0.9 : 0, shadowRadius: 8, elevation: i === value ? 6 : 0 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ color: i === value ? '#fff' : colors.textDim, fontFamily: fonts.display, fontSize: 11, letterSpacing: 1.5 }}>{o.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Smoothed line chart with gradient fill inside a cut-corner card. */
export function WeekChart({ values, labels }: { values: number[]; labels: string[] }) {
  const [w, setW] = useState(0);
  const h = 210;
  const max = Math.max(60, ...values);
  const top = Math.ceil(max / 30) * 30;
  const L = 38, R = 14, T = 18, B = 34;
  const x = (i: number) => L + (i * (w - L - R)) / (values.length - 1);
  const y = (v: number) => T + (1 - v / top) * (h - T - B);
  let d = '';
  values.forEach((v, i) => {
    if (i === 0) d = `M${x(0)},${y(v)}`;
    else { const cx = (x(i - 1) + x(i)) / 2; d += ` C${cx},${y(values[i - 1])} ${cx},${y(v)} ${x(i)},${y(v)}`; }
  });
  const area = `${d} L${x(values.length - 1)},${h - B} L${x(0)},${h - B} Z`;
  return (
    <View style={{ height: h }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Frame w={w} h={h} accent={colors.border} />
          <Defs>
            <LinearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.accent} stopOpacity="0.35" /><Stop offset="1" stopColor={colors.accent} stopOpacity="0" /></LinearGradient>
          </Defs>
          {[0, 1, 2, 3, 4].map((i) => {
            const v = (top / 4) * i;
            return <G key={i}><Line x1={L} x2={w - R} y1={y(v)} y2={y(v)} stroke={colors.borderDim} strokeOpacity={0.5} strokeWidth={1} /><SvgText x={L - 8} y={y(v) + 4} fontSize="11" fill={colors.textDim} textAnchor="end">{Math.round(v)}</SvgText></G>;
          })}
          <Path d={area} fill="url(#wa)" />
          <Path d={d} fill="none" stroke={colors.glow} strokeOpacity={0.35} strokeWidth={8} strokeLinecap="round" />
          <Path d={d} fill="none" stroke={colors.accent} strokeWidth={3} strokeLinecap="round" />
          {labels.map((l, i) => <SvgText key={i} x={x(i)} y={h - 12} fontSize="12" fontWeight="bold" fill={colors.textDim} textAnchor="middle">{l}</SvgText>)}
        </Svg>
      ) : null}
    </View>
  );
}

export function Consistency({ days, labels }: { days: boolean[]; labels: string[] }) {
  const [w, setW] = useState(0);
  const h = 96;
  return (
    <View style={{ height: h }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          <Frame w={w} h={h} accent={colors.border} />
          {days.map((on, i) => {
            const cx = 28 + (i * (w - 56)) / (days.length - 1);
            return (
              <G key={i}>
                {on ? <Rect x={cx - 16} y={16} width={32} height={32} rx={4} fill={colors.success} opacity={0.25} /> : null}
                <Rect x={cx - 12} y={20} width={24} height={24} rx={3} fill={on ? colors.success : 'none'} fillOpacity={0.75} stroke={on ? colors.success : colors.borderDim} strokeWidth={2} />
                <SvgText x={cx} y={74} fontSize="12" fontWeight={i === days.length - 1 ? 'bold' : 'normal'} fill={i === days.length - 1 ? '#fff' : colors.textDim} textAnchor="middle">{labels[i]}</SvgText>
              </G>
            );
          })}
        </Svg>
      ) : null}
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: 12, letterSpacing: 4, marginLeft: 6, marginTop: 6 }}>{children.toUpperCase()}</Text>;
}
