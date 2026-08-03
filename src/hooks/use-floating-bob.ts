import { useEffect } from "react";
import { Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

/** A gentle, endless up-down float — used to bring illustrations to life. */
export function useFloatingBob(distance = 8, duration = 1400) {
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.value = withRepeat(
      withSequence(
        withTiming(-distance, { duration, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [distance, duration, offset]);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
}
