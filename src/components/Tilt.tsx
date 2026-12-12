import { ReactNode, useRef } from 'react';
import { Animated, Easing, GestureResponderEvent, LayoutChangeEvent, ViewStyle } from 'react-native';

/** Cards lean towards the finger (perspective tilt) and spring back. Only observes touches, so buttons inside keep working. */
export function Tilt({ children, style, max = 6 }: { children: ReactNode; style?: ViewStyle; max?: number }) {
  const rx = useRef(new Animated.Value(0)).current;
  const ry = useRef(new Animated.Value(0)).current;
  const size = useRef({ w: 1, h: 1 });
  const set = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const nx = Math.max(-1, Math.min(1, (locationX / size.current.w - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, (locationY / size.current.h - 0.5) * 2));
    Animated.timing(ry, { toValue: nx * max, duration: 90, useNativeDriver: true, easing: Easing.out(Easing.quad) }).start();
    Animated.timing(rx, { toValue: -ny * max, duration: 90, useNativeDriver: true, easing: Easing.out(Easing.quad) }).start();
  };
  const release = () => {
    Animated.spring(rx, { toValue: 0, friction: 5, tension: 90, useNativeDriver: true }).start();
    Animated.spring(ry, { toValue: 0, friction: 5, tension: 90, useNativeDriver: true }).start();
  };
  const onLayout = (e: LayoutChangeEvent) => { size.current = { w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 }; };
  const rotX = rx.interpolate({ inputRange: [-30, 30], outputRange: ['-30deg', '30deg'] });
  const rotY = ry.interpolate({ inputRange: [-30, 30], outputRange: ['-30deg', '30deg'] });
  return (
    <Animated.View
      onLayout={onLayout}
      onTouchStart={set}
      onTouchMove={set}
      onTouchEnd={release}
      onTouchCancel={release}
      style={[style, { transform: [{ perspective: 700 }, { rotateX: rotX }, { rotateY: rotY }] }]}
    >
      {children}
    </Animated.View>
  );
}
