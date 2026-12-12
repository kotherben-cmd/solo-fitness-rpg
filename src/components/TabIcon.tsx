import Svg, { Circle, Path, Polygon } from 'react-native-svg';

export type TabIconName = 'status' | 'quests' | 'map' | 'friends' | 'profile' | 'inventory';

/** Crisp vector tab icons (stroke based, scale to any density). */
export function TabIcon({ name, color, size = 24 }: { name: TabIconName; color: unknown; size?: number }) {
  const p = { stroke: String(color), strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'status' ? (
        <>
          <Polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" {...p} />
          <Path d="M12 8 L15.5 13 L13 13 L13 16 L11 16 L11 13 L8.5 13 Z" {...p} />
        </>
      ) : null}
      {name === 'quests' ? (
        <>
          <Path d="M6 3.5 H18 V20.5 H6 Z" {...p} />
          <Path d="M9 9 l1.5 1.5 L13.5 7.5 M9 15 h6" {...p} />
        </>
      ) : null}
      {name === 'map' ? (
        <>
          <Path d="M12 21 C7 15.5 5.5 12.5 5.5 9.5 a6.5 6.5 0 0 1 13 0 C18.5 12.5 17 15.5 12 21 Z" {...p} />
          <Circle cx="12" cy="9.5" r="2.3" {...p} />
        </>
      ) : null}
      {name === 'friends' ? (
        <>
          <Circle cx="9" cy="8.5" r="3" {...p} />
          <Path d="M3.5 19.5 a5.5 5.5 0 0 1 11 0" {...p} />
          <Circle cx="17" cy="9.5" r="2.3" {...p} />
          <Path d="M16 14.2 a4.5 4.5 0 0 1 5 5.3" {...p} />
        </>
      ) : null}
      {name === 'inventory' ? (
        <>
          <Path d="M5 8 H19 V20.5 H5 Z" {...p} />
          <Path d="M8.5 8 V5.5 a3.5 3.5 0 0 1 7 0 V8" {...p} />
          <Path d="M9.5 13 H14.5" {...p} />
        </>
      ) : null}
      {name === 'profile' ? (
        <>
          <Circle cx="12" cy="8.5" r="3.5" {...p} />
          <Path d="M4.5 20.5 a7.5 7.5 0 0 1 15 0" {...p} />
        </>
      ) : null}
    </Svg>
  );
}
