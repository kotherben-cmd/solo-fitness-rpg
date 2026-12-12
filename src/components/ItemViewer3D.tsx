import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { normKey } from '../game/itemCatalog';
import { ITEM_GLB } from '../game/itemModels';
import { VIEWER_JS } from '../game/itemViewerBundle';
import { RARITIES, Rarity, RARITY_COLOR, Slot } from '../game/loot';
import { ItemAura } from './ItemAura';
import { colors, fonts } from '../theme/colors';

/** Real-time 3D view (three.js in a WebView): a hand-modelled PBR item on a glowing plinth with bloom and rarity particles, drag to rotate. Falls back to the animated 2D picture if WebGL is unavailable. */
/** Decorative 3D model (rank emblem, dungeon portal) without item fallback or caption. */
export function Model3D({ modelKey, color, tier, height }: { modelKey: string; color: string; tier: number; height: number }) {
  return <ItemViewer3D name={modelKey} slot={null} rarity="common" height={height} color={color} tier={tier} bare />;
}

export function ItemViewer3D({ name, slot, rarity, height = 280, color, tier, bare }: { name: string; slot: Slot | null; rarity: Rarity; height?: number; color?: string; tier?: number; bare?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const html = useMemo(() => {
        return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:transparent;overflow:hidden;touch-action:none"><canvas id="c" style="width:100vw;height:100vh;display:block"></canvas><script>${VIEWER_JS}</script><script>startViewer(${JSON.stringify(normKey(name))},${JSON.stringify(slot)},${JSON.stringify(color ?? RARITY_COLOR[rarity])},${tier ?? RARITIES.indexOf(rarity)},${JSON.stringify(ITEM_GLB[normKey(name).replace(/[ -]/g, '_')] ?? null)});</script></body></html>`;
  }, [name, slot, rarity, color, tier]);
  useEffect(() => {
    const t = setTimeout(() => { if (!ready) setFailed(true); }, 9000);
    return () => clearTimeout(t);
  }, [ready]);
  if (failed && bare) return <View style={{ height }} />;
  if (failed) return <View style={{ alignItems: 'center' }}><ItemAura name={name} slot={slot} rarity={rarity} size={height * 0.75} /></View>;
  const onMessage = (e: WebViewMessageEvent) => {
    const m = e.nativeEvent.data;
    if (m === 'ok') setReady(true);
    else if (m.startsWith('fail')) setFailed(true);
  };
  return (
    <View style={{ height }}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={{ backgroundColor: 'transparent', flex: 1 }}
        containerStyle={{ backgroundColor: 'transparent' }}
        scrollEnabled={false}
        javaScriptEnabled
        androidLayerType="hardware"
        onMessage={onMessage}
        onError={() => setFailed(true)}
      />
      {bare ? null : <Text style={{ position: 'absolute', bottom: 0, alignSelf: 'center', color: colors.textDim, fontFamily: fonts.body, fontSize: 12, letterSpacing: 2 }}>
        {ready ? 'ZIEHEN ZUM DREHEN · 3D' : 'LADE 3D-MODELL ...'}
      </Text>}
    </View>
  );
}
