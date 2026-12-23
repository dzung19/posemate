import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { POSE_OUTLINES } from '@/data/poseOutlines';
import { OVERLAY_COLORS, type OverlayColorId } from '@/theme/tokens';
import type { OutlinePresetId } from '@/types/pose';

interface PoseOutlineSvgProps {
  presetId: OutlinePresetId;
  customPaths?: string[];
  colorId?: OverlayColorId;
  strokeScale?: number;
  showGuides?: boolean;
  flipped?: boolean;
  width?: number | string;
  height?: number | string;
}

/**
 * Dual-stroke SVG outline renderer:
 * Renders a soft dark halo underneath the crisp bright stroke so the guide
 * remains readable both in bright sunlight and dim indoor cafes.
 */
export const PoseOutlineSvg: React.FC<PoseOutlineSvgProps> = React.memo(
  ({
    presetId,
    customPaths,
    colorId = 'white',
    strokeScale = 1,
    showGuides = true,
    flipped = false,
    width = '100%',
    height = '100%',
  }) => {
    const def = POSE_OUTLINES[presetId] ?? POSE_OUTLINES.female_cafe;
    const palette =
      OVERLAY_COLORS.find((c) => c.id === colorId) ?? OVERLAY_COLORS[0];
    const paths = customPaths && customPaths.length > 0 ? customPaths : def.paths;

    const haloWidth = 5.2 * strokeScale;
    const mainWidth = 2.4 * strokeScale;
    const guideWidth = 1.2 * strokeScale;

    return (
      <Svg
        viewBox={def.viewBox}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
        style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}
      >
        {/* Subtle guide lines (eye-line, horizon, symmetry axis) */}
        {showGuides && def.guides && (
          <G>
            {def.guides.map((d, idx) => (
              <Path
                key={`g-${idx}`}
                d={d}
                stroke={palette.shadow}
                strokeWidth={guideWidth + 1.4}
                strokeDasharray="6 6"
                fill="none"
                strokeLinecap="round"
                opacity={0.55}
              />
            ))}
            {def.guides.map((d, idx) => (
              <Path
                key={`gm-${idx}`}
                d={d}
                stroke={palette.stroke}
                strokeWidth={guideWidth}
                strokeDasharray="6 6"
                fill="none"
                strokeLinecap="round"
                opacity={0.45}
              />
            ))}
          </G>
        )}

        {/* Outer dark halo for outdoor sunlight contrast */}
        <G>
          {paths.map((d, idx) => (
            <Path
              key={`h-${idx}`}
              d={d}
              stroke={palette.shadow}
              strokeWidth={haloWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </G>

        {/* Inner crisp bright pose contour */}
        <G>
          {paths.map((d, idx) => (
            <Path
              key={`p-${idx}`}
              d={d}
              stroke={palette.stroke}
              strokeWidth={mainWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </G>

        {/* Head/eye focus anchor markers */}
        {showGuides && def.anchors && (
          <G>
            {def.anchors.map((a, idx) => (
              <React.Fragment key={`a-${idx}`}>
                <Circle
                  cx={a.cx}
                  cy={a.cy}
                  r={a.r + 1.4}
                  fill={palette.shadow}
                />
                <Circle cx={a.cx} cy={a.cy} r={a.r} fill={palette.stroke} />
              </React.Fragment>
            ))}
          </G>
        )}
      </Svg>
    );
  }
);
PoseOutlineSvg.displayName = 'PoseOutlineSvg';
