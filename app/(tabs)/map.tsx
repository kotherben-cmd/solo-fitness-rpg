import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { SystemWindow } from '../../src/components/SystemWindow';
import { distanceM, ENTER_RADIUS_M, gatesAround } from '../../src/game/dungeons';

const RANK_PIN: Record<string, string> = { E: '#8A94A6', D: '#4DA3FF', C: '#2EE6A6', B: '#B26BFF', A: '#FF8A3C', S: '#FF3B5C' };

type MapsModule = typeof import('react-native-maps');

export default function WorldMap() {
  // Loaded lazily so a missing Google Maps key can never crash the app at startup.
  const [maps, setMaps] = useState<MapsModule | null>(null);
  const [mapsError, setMapsError] = useState<string | null>(null);
  useEffect(() => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      setMaps(require('react-native-maps'));
    } catch (e) {
      setMapsError(String(e));
    }
  }, []);

  const router = useRouter();
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    (async () => {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return setDenied(true);
      const cur = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setPos({ lat: cur.coords.latitude, lng: cur.coords.longitude });
      sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 25 }, (l) =>
        setPos({ lat: l.coords.latitude, lng: l.coords.longitude }),
      );
    })();
    return () => sub?.remove();
  }, []);

  // Recompute only when the player moves to another ~330 m cell.
  const cellKey = pos ? `${Math.floor(pos.lat / 0.003)}:${Math.floor(pos.lng / 0.003)}` : '';
  const gates = useMemo(() => (pos ? gatesAround(pos.lat, pos.lng, 6) : []), [cellKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (denied) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16 }}>
        <SystemWindow title="Weltkarte">
          <Text style={{ color: colors.text }}>Ohne Standortfreigabe zeigt das System dir keine Dungeon-Tore. Erlaube den Standort in den Handy-Einstellungen.</Text>
        </SystemWindow>
      </SafeAreaView>
    );
  }
  if (mapsError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16 }}>
        <SystemWindow title="Weltkarte">
          <Text style={{ color: colors.danger }}>Karte nicht verfügbar: {mapsError}</Text>
        </SystemWindow>
      </SafeAreaView>
    );
  }
  if (!pos || !maps) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent', padding: 16 }}>
        <Text style={{ color: colors.textDim }}>Suche deinen Standort ...</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <maps.default
        style={StyleSheet.absoluteFill}
        userInterfaceStyle="dark"
        showsUserLocation
        initialRegion={{ latitude: pos.lat, longitude: pos.lng, latitudeDelta: 0.012, longitudeDelta: 0.012 }}
      >
        {gates.map((g) => (
          <View key={g.id}>
            <maps.Circle center={{ latitude: g.lat, longitude: g.lng }} radius={ENTER_RADIUS_M} strokeColor={RANK_PIN[g.rank]} fillColor={RANK_PIN[g.rank] + '22'} />
            <maps.Marker
              coordinate={{ latitude: g.lat, longitude: g.lng }}
              pinColor={RANK_PIN[g.rank]}
              title={`${g.rank}-Rang: ${g.name}`}
              description={`${Math.round(distanceM(pos.lat, pos.lng, g.lat, g.lng))} m entfernt`}
              onCalloutPress={() => router.push({ pathname: '/dungeon', params: { id: g.id } })}
            />
          </View>
        ))}
      </maps.default>
      <SafeAreaView style={{ position: 'absolute', top: 0, left: 8, right: 8 }} pointerEvents="none">
        <SystemWindow title={`${gates.length} Tore in der Nähe`}>
          <Text style={{ color: colors.textDim, fontSize: 12 }}>Tippe auf ein Tor und dann auf die Beschriftung, um den Dungeon zu öffnen.</Text>
        </SystemWindow>
      </SafeAreaView>
    </View>
  );
}
