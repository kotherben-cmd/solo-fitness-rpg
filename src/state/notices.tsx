import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Modal, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SystemWindow } from '../components/SystemWindow';
import { SystemButton } from '../components/SystemButton';
import { colors } from '../theme/colors';

export type Notice = { title?: string; lines: string[]; tone?: 'info' | 'warn' | 'reward' };
type Ctx = { notify: (n: Notice) => void };

const NoticeContext = createContext<Ctx>({ notify: () => {} });

/** Pop-up "[BENACHRICHTIGUNG]" windows in the System style, shown one after another. */
export function NoticeProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Notice[]>([]);
  const scale = useRef(new Animated.Value(0.7)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const current = queue[0];

  const notify = useCallback((n: Notice) => setQueue((q) => [...q, n]), []);

  useEffect(() => {
    if (!current) return;
    scale.setValue(0.7);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    Haptics.notificationAsync(current.tone === 'warn' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [current, scale, opacity]);

  const accent = current?.tone === 'warn' ? colors.danger : current?.tone === 'reward' ? colors.gold : colors.accent;

  return (
    <NoticeContext.Provider value={{ notify }}>
      {children}
      <Modal visible={!!current} transparent animationType="none" onRequestClose={() => setQueue((q) => q.slice(1))}>
        <View style={styles.backdrop}>
          <Animated.View style={{ width: '100%', opacity, transform: [{ scale }] }}>
            <SystemWindow title={current?.title ?? '[ Benachrichtigung ]'}>
              {current?.lines.map((l, i) => (
                <Text key={i} style={{ color: i === 0 ? accent : colors.text, fontSize: i === 0 ? 17 : 14, fontWeight: i === 0 ? '800' : '400', textAlign: 'center', marginBottom: 8 }}>
                  {l}
                </Text>
              ))}
              <View style={{ marginTop: 8 }}>
                <SystemButton label="Bestätigen" onPress={() => setQueue((q) => q.slice(1))} />
              </View>
            </SystemWindow>
          </Animated.View>
        </View>
      </Modal>
    </NoticeContext.Provider>
  );
}

export const useNotices = () => useContext(NoticeContext);

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2,4,14,0.78)', justifyContent: 'center', padding: 24 },
});
