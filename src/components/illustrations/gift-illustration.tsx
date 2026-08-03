import Svg, { Ellipse, Path, Rect } from "react-native-svg";

import { useTheme } from "@/hooks/use-theme";

const GOLD = "#F5B942";
const GOLD_DARK = "#D89A2C";

function Sparkle({ x, y, size, opacity }: { x: number; y: number; size: number; opacity: number }) {
  return (
    <Path
      d={`M${x} ${y - size} L${x + size * 0.3} ${y - size * 0.3} L${x + size} ${y} L${x + size * 0.3} ${
        y + size * 0.3
      } L${x} ${y + size} L${x - size * 0.3} ${y + size * 0.3} L${x - size} ${y} L${x - size * 0.3} ${
        y - size * 0.3
      } Z`}
      fill={GOLD}
      opacity={opacity}
    />
  );
}

/** A wrapped gift box, used to welcome the user on the login screen. */
export function GiftIllustration({ size = 160 }: { size?: number }) {
  const theme = useTheme();

  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Ellipse cx={80} cy={138} rx={44} ry={8} fill={theme.backgroundSelected} />

      <Sparkle x={30} y={40} size={6} opacity={0.9} />
      <Sparkle x={128} y={55} size={8} opacity={0.8} />
      <Sparkle x={112} y={24} size={5} opacity={0.7} />

      <Rect x={36} y={78} width={88} height={56} rx={8} fill={theme.primary} />
      <Rect x={26} y={58} width={108} height={24} rx={7} fill={theme.primary} />

      <Rect x={70} y={58} width={20} height={76} fill={theme.background} opacity={0.9} />

      <Path
        d="M80 58 C58 58 54 38 66 34 C76 31 80 46 80 58 Z"
        fill={GOLD}
      />
      <Path
        d="M80 58 C102 58 106 38 94 34 C84 31 80 46 80 58 Z"
        fill={GOLD_DARK}
      />
      <Rect x={73} y={52} width={14} height={12} rx={3} fill={GOLD} />
    </Svg>
  );
}
