import { useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/colors';

type P = { weight_kg: number; logged_at: string };
const fmt = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.`;
};

/** Weight over time: kg on the left (Y axis), entry dates at the bottom (X axis). */
export function WeightChart({ data, height = 220 }: { data: P[]; height?: number }) {
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const pts = data.slice(-12);
  if (pts.length < 2) return <View onLayout={onLayout} />;
  const ws = pts.map((d) => Number(d.weight_kg));
  const min = Math.floor(Math.min(...ws) - 1);
  const max = Math.ceil(Math.max(...ws) + 1);
  const L = 44, R = 14, T = 12, B = 40;
  const x = (i: number) => L + (i * (w - L - R)) / (pts.length - 1);
  const y = (v: number) => T + (1 - (v - min) / (max - min)) * (height - T - B);
  const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) / 4) * i);
  const line = ws.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ');
  const area = `${line} L${x(pts.length - 1)},${height - B} L${x(0)},${height - B} Z`;
  const step = Math.ceil(pts.length / 5);
  return (
    <View onLayout={onLayout}>
      {w > 0 ? (
        <Svg width={w} height={height}>
          <Defs>
            <LinearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors.success} stopOpacity="0.3" /><Stop offset="1" stopColor={colors.success} stopOpacity="0" /></LinearGradient>
          </Defs>
          {ticks.map((t, i) => (
            <G key={i}>
              <Line x1={L} x2={w - R} y1={y(t)} y2={y(t)} stroke={colors.borderDim} strokeOpacity={0.6} strokeWidth={1} />
              <SvgText x={L - 6} y={y(t) + 4} fontSize="11" fill={colors.textDim} textAnchor="end">{t.toFixed(t % 1 ? 1 : 0)}</SvgText>
            </G>
          ))}
          <SvgText x={4} y={T + 4} fontSize="10" fill={colors.textDim}>kg</SvgText>
          <Path d={area} fill="url(#wg)" />
          <Path d={line} fill="none" stroke={colors.success} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
          {pts.map((p, i) => (
            <G key={i}>
              <Circle cx={x(i)} cy={y(ws[i])} r={3.5} fill={colors.bg} stroke={colors.success} strokeWidth={2} />
              {i % step === 0 || i === pts.length - 1 ? <SvgText x={x(i)} y={height - B + 16} fontSize="10" fill={colors.textDim} textAnchor="middle">{fmt(p.logged_at)}</SvgText> : null}
            </G>
          ))}
          <SvgText x={(L + w - R) / 2} y={height - 6} fontSize="10" fill={colors.textDim} textAnchor="middle">Datum der Messung</SvgText>
        </Svg>
      ) : null}
    </View>
  );
}
