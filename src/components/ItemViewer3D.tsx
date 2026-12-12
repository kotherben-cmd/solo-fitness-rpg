import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { itemSvg } from '../game/itemArt';
import { VIEWER_JS } from '../game/itemViewerBundle';
import { RARITIES, Rarity, RARITY_COLOR, Slot } from '../game/loot';
import { ItemAura } from './ItemAura';
import { colors, fonts } from '../theme/colors';

/** Real-time 3D view (three.js in a WebView): the item's artwork is extruded into a bevelled metal model with rarity-coloured
 *  glow, drag to rotate. Falls back to the animated 2D picture if WebGL is unavailable. */
export function ItemViewer3D({ name, slot, rarity, height = 280 }: { name: string; slot: Slot | null; rarity: Rarity; height?: number }) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const html = useMemo(() => {
    const svg = itemSvg(name, slot, rarity, false);
    return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:transparent;overflow:hidden;touch-action:none"><canvas id="c" style="width:100vw;height:100vh;display:block"></canvas><script>${VIEWER_JS}</script><script>startViewer(${JSON.stringify(svg)},${JSON.stringify(RARITY_COLOR[rarity])},${RARITIES.indexOf(rarity)});</script></body></html>`;
  }, [name, slot, rarity]);
  useEffect(() => {
    const t = setTimeout(() => { if (!ready) setFailed(true); }, 9000);
    return () => clearTimeout(t);
  }, [ready]);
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
      <Text style={{ position: 'absolute', bottom: 0, alignSelf: 'center', color: colors.textDim, fontFamily: fonts.body, fontSize: 12, letterSpacing: 2 }}>
        {ready ? 'ZIEHEN ZUM DREHEN · 3D' : 'LADE 3D-MODELL ...'}
      </Text>
    </View>
  );
}
