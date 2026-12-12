import Svg, { Circle, Polyline, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/colors';

type P = { weight_kg: number; logged_at: string };

export function WeightChart({ data, width = 300, height = 140 }: { data: P[]; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const ws = data.map((d) => Number(d.weight_kg));
  const min = Math.min(...ws) - 1;
  const max = Math.max(...ws) + 1;
  const pad = 24;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (data.length - 1);
  const y = (w: number) => height - pad - ((w - min) / (max - min)) * (height - pad * 2);
  const pts = ws.map((w, i) => `${x(i)},${y(w)}`).join(' ');
  return (
    <Svg width={width} height={height}>
      <Polyline points={pts} fill="none" stroke={colors.accent} strokeWidth={2} />
      {ws.map((w, i) => (
        <Circle key={i} cx={x(i)} cy={y(w)} r={3} fill={colors.glow} />
      ))}
      <SvgText x={pad} y={12} fill={colors.textDim} fontSize={10}>{`${max.toFixed(0)} kg`}</SvgText>
      <SvgText x={pad} y={height - 6} fill={colors.textDim} fontSize={10}>{`${min.toFixed(0)} kg`}</SvgText>
    </Svg>
  );
}
