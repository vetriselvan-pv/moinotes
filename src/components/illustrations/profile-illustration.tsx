import Svg, { Circle, ClipPath, Defs, G, Path } from "react-native-svg";

import { useTheme } from "@/hooks/use-theme";

const GOLD = "#F5B942";

type ProfileIconProps = {
  size?: number;
  /** "illustrated" = colorful badge for the Profile screen. "glyph" = single-color silhouette for nav icons. */
  variant?: "illustrated" | "glyph";
  /** Fill color for the glyph variant (ignored for "illustrated", which is theme-driven). */
  color?: string;
};

const HEAD = "M50 24 C40 24 34 32 34 41 C34 50 40 57 50 57 C60 57 66 50 66 41 C66 32 60 24 50 24 Z";
const BODY = "M14 96 C14 66 30 57 50 57 C70 57 86 66 86 96 Z";
const BOWTIE = "M50 57 L43 66 L50 75 L57 66 Z";

/** A friendly bust/avatar icon — used as the Profile screen avatar and Profile nav icon. */
export function ProfileIcon({ size = 96, variant = "illustrated", color = "#000000" }: ProfileIconProps) {
  const theme = useTheme();

  if (variant === "glyph") {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={HEAD} fill={color} />
        <Path d={BODY} fill={color} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id="profileBadge">
          <Circle cx={50} cy={50} r={48} />
        </ClipPath>
      </Defs>
      <Circle cx={50} cy={50} r={48} fill={theme.backgroundElement} />
      <G clipPath="url(#profileBadge)">
        <Path d={HEAD} fill={theme.primary} />
        <Path d={BODY} fill={theme.primary} />
      </G>
      <Path d={BOWTIE} fill={GOLD} />
    </Svg>
  );
}
