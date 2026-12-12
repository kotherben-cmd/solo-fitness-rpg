import { Tabs } from 'expo-router';
import { TabIcon } from '../../src/components/TabIcon';
import { colors } from '../../src/theme/colors';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarStyle: { backgroundColor: colors.bgElevated, borderTopColor: colors.border, borderTopWidth: 1 },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textDim,
        tabBarLabelStyle: { fontSize: 10, lineHeight: 13 },
        tabBarAllowFontScaling: false,
      }}
    >
      <Tabs.Screen name="status" options={{ title: 'Status', tabBarIcon: ({ color }) => <TabIcon name="status" color={color} /> }} />
      <Tabs.Screen name="quests" options={{ title: 'Quests', tabBarIcon: ({ color }) => <TabIcon name="quests" color={color} /> }} />
      <Tabs.Screen name="inventory" options={{ title: 'Ausrüstung', tabBarIcon: ({ color }) => <TabIcon name="inventory" color={color} /> }} />
      <Tabs.Screen name="map" options={{ title: 'Karte', tabBarIcon: ({ color }) => <TabIcon name="map" color={color} /> }} />
      <Tabs.Screen name="friends" options={{ title: 'Freunde', tabBarIcon: ({ color }) => <TabIcon name="friends" color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil', tabBarIcon: ({ color }) => <TabIcon name="profile" color={color} /> }} />
    </Tabs>
  );
}
