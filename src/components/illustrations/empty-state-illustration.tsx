import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

import { useTheme } from "@/hooks/use-theme";

/** An open, empty box paired with a magnifying glass — used for empty lists/search results. */
export function EmptyStateIllustration({ size = 140 }: { size?: number }) {
  const theme = useTheme();

  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Path
        d="M40 70 L30 46 L58 40 L80 60 L102 40 L130 46 L120 70 Z"
        fill={theme.backgroundElement}
        stroke={theme.backgroundSelected}
        strokeWidth={2}
      />
      <Rect
        x={40}
        y={70}
        width={80}
        height={50}
        rx={6}
        fill={theme.backgroundElement}
        stroke={theme.backgroundSelected}
        strokeWidth={2}
      />
      <Line x1={56} y1={90} x2={90} y2={90} stroke={theme.textSecondary} strokeWidth={3} strokeLinecap="round" opacity={0.4} />
      <Line x1={56} y1={100} x2={78} y2={100} stroke={theme.textSecondary} strokeWidth={3} strokeLinecap="round" opacity={0.3} />

      <Circle cx={110} cy={112} r={16} fill="none" stroke={theme.textSecondary} strokeWidth={4} opacity={0.6} />
      <Line x1={121} y1={123} x2={132} y2={134} stroke={theme.textSecondary} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    </Svg>
  );
}
