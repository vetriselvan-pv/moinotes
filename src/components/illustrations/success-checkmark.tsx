import { useEffect } from "react";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { useAnimatedProps, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";

import { useTheme } from "@/hooks/use-theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const CHECK_LENGTH = 46;

/** A circle that pops in, followed by a checkmark drawing itself — used after a successful save. */
export function SuccessCheckmark({ size = 96 }: { size?: number }) {
  const theme = useTheme();
  const circleProgress = useSharedValue(0);
  const checkProgress = useSharedValue(0);

  useEffect(() => {
    circleProgress.value = withSpring(1, { damping: 9, stiffness: 140 });
    checkProgress.value = withDelay(180, withTiming(1, { duration: 320 }));
  }, [checkProgress, circleProgress]);

  const circleAnimatedProps = useAnimatedProps(() => ({
    r: 40 * circleProgress.value,
    opacity: circleProgress.value,
  }));

  const checkAnimatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - checkProgress.value),
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <AnimatedCircle cx={50} cy={50} fill={theme.success} animatedProps={circleAnimatedProps} />
      <AnimatedPath
        d="M32 52 L45 64 L70 36"
        stroke={theme.primaryText}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeDasharray={CHECK_LENGTH}
        animatedProps={checkAnimatedProps}
      />
    </Svg>
  );
}
