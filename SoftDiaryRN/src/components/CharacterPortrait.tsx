import React, { useEffect, useId, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { CharacterPose, Mood, hexAlpha, moodColors } from '../models/types';
import { useApp } from '../context/AppContext';

type Props = {
  mood: Mood;
  pose?: CharacterPose;
  height?: number;
  showPlatform?: boolean;
  animated?: boolean;
};

/** SoftDiary CharacterPortraitView — geometry/colors/animation aligned to native. */
export function CharacterPortrait({
  mood,
  pose = 'idle',
  height = 220,
  showPlatform = true,
  animated = true,
}: Props) {
  const { skin } = useApp();
  const uid = useId().replace(/:/g, '');
  const s = height / 220;
  const colors = moodColors(mood);
  const breathe = useRef(new Animated.Value(0)).current;
  const sparkle = useRef(new Animated.Value(0)).current;
  const [blink, setBlink] = useState(false);
  const [breatheOn, setBreatheOn] = useState(false);

  useEffect(() => {
    if (!animated) {
      breathe.setValue(0);
      sparkle.setValue(0);
      setBreatheOn(false);
      return;
    }
    setBreatheOn(true);
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    const sp = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkle, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sparkle, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    b.start();
    sp.start();
    return () => {
      b.stop();
      sp.stop();
    };
  }, [animated, breathe, sparkle, mood, pose]);

  useEffect(() => {
    if (!animated || pose === 'sleep' || mood === 'sleepy' || mood === 'rainy') return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        setBlink(true);
        setTimeout(() => {
          if (cancelled) return;
          setBlink(false);
          loop();
        }, 90);
      }, 2200 + Math.random() * 1800);
    };
    loop();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [animated, mood, pose]);

  const W = 170 * s;
  const H = (220 + 16) * s;
  const sitLike = pose === 'sit' || pose === 'sleep';
  const dressY = sitLike ? 22 : 28;
  const headY = sitLike ? -18 : -36;
  const armsY = sitLike ? 10 : 8;
  const cy = 110;
  const t = breatheOn ? 1 : 0;

  const poseOffsetY = (v: number) => {
    switch (pose) {
      case 'cheer':
        return (v ? -10 : -2) * s;
      case 'sleep':
        return 8 * s;
      case 'sit':
        return 18 * s;
      default:
        return (v ? -3 : 0) * s;
    }
  };
  const poseRotation = (v: number) => {
    switch (pose) {
      case 'wave':
        return v ? 3 : -2;
      case 'shy':
        return v ? -4 : -2;
      case 'cheer':
        return v ? 4 : -4;
      default:
        return v ? 1.2 : -1.2;
    }
  };
  const armLift = (side: number, v: number) => {
    if (pose === 'wave' && side > 0) return v ? -55 : -35;
    if (pose === 'cheer') return v ? -70 : -50;
    if (pose === 'shy' && side < 0) return 25;
    if (pose === 'sleep') return 40;
    return v ? 8 : -4;
  };

  const mouthPath = () => {
    switch (mood) {
      case 'sunny':
      case 'curious':
        return 'M0 2 Q10 12 20 2';
      case 'calm':
        return 'M3 5 Q10 8 17 5';
      case 'sleepy':
        return 'M4 6 Q10 2 16 6';
      case 'rainy':
        return 'M2 8 Q10 1 18 8';
      case 'stormy':
        return 'M4 6 L16 6';
    }
  };

  const gid = {
    plat: `plat_${uid}`,
    outfit: `outfit_${uid}`,
    face: `face_${uid}`,
  };

  return (
    <View style={{ width: W, height: H, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Animated.View
        style={{
          width: W,
          height: H,
          transform: [
            {
              translateY: breathe.interpolate({
                inputRange: [0, 1],
                outputRange: [poseOffsetY(0), poseOffsetY(1)],
              }),
            },
            {
              rotate: breathe.interpolate({
                inputRange: [0, 1],
                outputRange: [`${poseRotation(0)}deg`, `${poseRotation(1)}deg`],
              }),
            },
            {
              scale: breathe.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.02],
              }),
            },
          ],
        }}
      >
        <Svg width={W} height={H} viewBox="0 0 170 236">
          <Defs>
            <RadialGradient id={gid.plat} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={colors.accent} stopOpacity={0.35} />
              <Stop offset="100%" stopColor={colors.accent} stopOpacity={0.05} />
            </RadialGradient>
            <LinearGradient id={gid.outfit} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={colors.outfit} />
              <Stop offset="100%" stopColor={colors.outfit} stopOpacity={0.75} />
            </LinearGradient>
            <LinearGradient id={gid.face} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="100%" stopColor={colors.skin} />
            </LinearGradient>
          </Defs>

          {showPlatform && (
            <Ellipse cx={85} cy={214} rx={70} ry={14} fill={`url(#${gid.plat})`} />
          )}

          {!sitLike && (
            <>
              <Leg
                x={85 - 14}
                y={98}
                skin={colors.skin}
                hair={colors.hair}
                bent={pose === 'cheer' && breatheOn}
              />
              <Leg x={85 + 14} y={98} skin={colors.skin} hair={colors.hair} bent={false} />
            </>
          )}

          <G transform={`translate(0 ${dressY})`}>
            <Rect x={85 - 29} y={cy - 10} width={58} height={54} rx={18} fill={`url(#${gid.outfit})`} />
            <Ellipse cx={85} cy={cy + 5} rx={9} ry={4} fill="#fff" opacity={0.45} />
            <Ellipse cx={85} cy={cy + 45} rx={43} ry={20} fill={colors.outfit} opacity={0.92} />
            <Ellipse
              cx={85}
              cy={cy + 45}
              rx={43}
              ry={20}
              fill="none"
              stroke="#fff"
              strokeOpacity={0.35}
              strokeWidth={2}
            />
            {sitLike && (
              <>
                <Rect
                  x={85 - 35}
                  y={cy + 52}
                  width={70}
                  height={22}
                  rx={11}
                  fill={colors.outfit}
                  opacity={0.85}
                />
                <Ellipse cx={85 - 14} cy={cy + 69} rx={9} ry={5} fill={hexAlpha(colors.hair, 0.85)} />
                <Ellipse cx={85 + 14} cy={cy + 69} rx={9} ry={5} fill={hexAlpha(colors.hair, 0.85)} />
              </>
            )}
          </G>

          <G transform={`translate(0 ${armsY})`}>
            <Arm side={-1} angle={armLift(-1, t) * -1} skin={colors.skin} />
            <Arm side={1} angle={armLift(1, t)} skin={colors.skin} />
          </G>

          <G transform={`translate(0 ${headY})`}>
            <Ellipse cx={85} cy={78} rx={39} ry={36} fill={colors.hair} />
            <Ellipse cx={85 - 34} cy={96} rx={11} ry={24} fill={colors.hair} opacity={0.95} />
            <Ellipse cx={85 + 34} cy={96} rx={11} ry={24} fill={colors.hair} opacity={0.95} />
            <Circle
              cx={85}
              cy={78}
              r={32}
              fill={`url(#${gid.face})`}
              stroke="#fff"
              strokeOpacity={0.7}
              strokeWidth={2}
            />
            <Rect x={85 - 29} y={45} width={58} height={22} rx={11} fill={colors.hair} />
            <Circle cx={85 - 16} cy={60} r={10} fill={colors.hair} />
            <Circle cx={85 + 16} cy={60} r={10} fill={colors.hair} />

            <Ellipse cx={85 - 16} cy={86} rx={5} ry={3.5} fill={colors.cheek} opacity={0.9} />
            <Ellipse cx={85 + 16} cy={86} rx={5} ry={3.5} fill={colors.cheek} opacity={0.9} />

            <Eye cx={85 - 7} cy={76} mood={mood} pose={pose} blink={blink} />
            <Eye cx={85 + 7} cy={76} mood={mood} pose={pose} blink={blink} />

            <G transform={`translate(${85 - 8} ${88}) scale(0.8)`}>
              <Path
                d={mouthPath()}
                stroke="#E89B9B"
                strokeWidth={2.2}
                fill="none"
                strokeLinecap="round"
              />
            </G>
          </G>

          {mood === 'sunny' && (
            <Path
              d="M140 40 l4 8 9 1 -7 6 2 9 -8 -4 -8 4 2 -9 -7 -6 9 -1 z"
              fill="#FFE082"
              opacity={0.9}
            />
          )}
          {mood === 'rainy' && (
            <>
              <Ellipse cx={85} cy={28} rx={22} ry={12} fill="#fff" opacity={0.85} />
              <Path
                d="M78 40 l-2 10 M85 42 l-2 10 M92 40 l-2 10"
                stroke="#9BB0C0"
                strokeWidth={2}
              />
            </>
          )}
          {mood === 'stormy' && (
            <Path d="M128 34 l-6 12 h6 l-4 10 12 -14 h-6 l4 -8 z" fill="#FFF59D" />
          )}
          {pose === 'cheer' && (
            <>
              <Circle cx={45} cy={30} r={4} fill={skin.butter} />
              <Circle cx={85} cy={26} r={4} fill={skin.mint} />
              <Circle cx={125} cy={30} r={4} fill={skin.lavender} />
            </>
          )}
        </Svg>

        {pose === 'sleep' && (
          <Animated.Text
            style={{
              position: 'absolute',
              right: 18 * s,
              top: 40 * s,
              fontSize: 16 * s,
              fontWeight: '700',
              color: 'rgba(255,255,255,0.9)',
              opacity: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }),
            }}
          >
            zzz
          </Animated.Text>
        )}
        {mood === 'curious' && (
          <Animated.Text
            style={{
              position: 'absolute',
              right: 12 * s,
              top: 36 * s,
              fontSize: 14 * s,
              fontWeight: '900',
              color: colors.accent,
              opacity: sparkle.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
            }}
          >
            ?
          </Animated.Text>
        )}
      </Animated.View>
    </View>
  );
}

function Leg({
  x,
  y,
  skin,
  hair,
  bent,
}: {
  x: number;
  y: number;
  skin: string;
  hair: string;
  bent: boolean;
}) {
  const h = bent ? 28 : 36;
  return (
    <G transform={`translate(${x} ${y}) rotate(${bent ? -12 : 0})`}>
      <Rect x={-7} y={0} width={14} height={h} rx={7} fill={skin} />
      <Ellipse cx={0} cy={h + 5} rx={9} ry={5} fill={hexAlpha(hair, 0.85)} />
    </G>
  );
}

function Arm({ side, angle, skin }: { side: number; angle: number; skin: string }) {
  const baseX = side * 34;
  return (
    <G transform={`translate(${85 + baseX} 8) rotate(${angle})`}>
      <Rect x={-6} y={0} width={12} height={36} rx={6} fill={skin} />
      <Circle cx={0} cy={38} r={7} fill={skin} />
    </G>
  );
}

function Eye({
  cx,
  cy,
  mood,
  pose,
  blink,
}: {
  cx: number;
  cy: number;
  mood: Mood;
  pose: CharacterPose;
  blink: boolean;
}) {
  if (pose === 'sleep' || mood === 'sleepy') {
    return <Rect x={cx - 5} y={cy - 1.1} width={10} height={2.2} rx={1.1} fill="#5C5470" />;
  }
  if (mood === 'rainy') {
    return (
      <G transform={`translate(${cx} ${cy}) rotate(16)`}>
        <Rect x={-1.25} y={-4.5} width={2.5} height={9} rx={1.25} fill="#5C5470" />
      </G>
    );
  }
  const h = blink ? 1.5 : 11;
  return (
    <G>
      <Rect x={cx - 3.5} y={cy - h / 2} width={7} height={h} rx={3.5} fill="#5C5470" />
      {!blink && <Circle cx={cx + 1.2} cy={cy - 2} r={1.25} fill="#fff" opacity={0.9} />}
    </G>
  );
}
