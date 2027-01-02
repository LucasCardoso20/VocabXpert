import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors } from '../../theme/colors';

export type VoxMood = 'wave' | 'read' | 'celebrate' | 'rest' | 'listen' | 'think';

interface Props {
  mood?: VoxMood;
  size?: number;
  /** Flutua de leve. Fica parado para quem reduz o movimento no aparelho. */
  animated?: boolean;
}

const INK = colors.ink;
const limb = { stroke: INK, strokeWidth: 7, strokeLinecap: 'round', fill: 'none' } as const;

/**
 * O Vox, mascote do VocabXpert: um balão de fala. Ele fala, ouve, lê e escreve,
 * então serve para tudo o que o app ensina hoje e vai ensinar depois.
 */
export default function Vox({ mood = 'wave', size = 120, animated = false }: Props) {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;

    let active = true;
    const loop = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(float, {
            toValue,
            duration: 1400,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          })
        )
      )
    );

    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (active && !reduce) loop.start();
    });

    return () => {
      active = false;
      loop.stop();
    };
  }, [animated, float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.05] });

  return (
    <Animated.View
      style={{ width: size, height: size, transform: [{ translateY }] }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Pernas e sapatos */}
        <Path d="M84 148v26M116 148v26" {...limb} />
        <Path d="M68 180c0-8 7-12 20-12v12zM100 180c0-8 7-12 20-12v12z" fill="#FF8A65" />

        {mood === 'celebrate' ? (
          <Path d="M46 92C30 82 24 66 26 48M154 92c16-10 22-26 20-44" {...limb} />
        ) : null}
        {mood === 'wave' ? (
          <Path d="M154 96c16-4 24-18 24-36M46 104c-12 6-16 16-14 28" {...limb} />
        ) : null}
        {mood === 'rest' || mood === 'listen' ? (
          <Path d="M46 106c-12 6-16 16-14 28M154 106c12 6 16 16 14 28" {...limb} />
        ) : null}
        {mood === 'think' ? <Path d="M46 106c-12 6-16 16-14 28" {...limb} /> : null}

        {/* Corpo: o balão, com a ponta embaixo à esquerda */}
        <Path
          d="M78 28h44c26 0 42 17 42 42v34c0 27-17 44-42 44H84l-30 20c-3 2-6 0-5-4l5-24c-12-8-18-20-18-36V70c0-25 16-42 42-42z"
          fill={colors.sun}
        />
        <Path
          d="M122 28c26 0 42 17 42 42v34c0 27-17 44-42 44h-14c25 0 40-17 40-44V70c0-25-14-42-38-42z"
          fill="#F5B21E"
          opacity={0.55}
        />
        <Path
          d="M58 64c3-11 11-18 22-19"
          stroke="#FFE59A"
          strokeWidth={7}
          strokeLinecap="round"
          fill="none"
        />

        <Ellipse cx={66} cy={103} rx={9} ry={6} fill="#FF9270" opacity={0.75} />
        <Ellipse cx={134} cy={103} rx={9} ry={6} fill="#FF9270" opacity={0.75} />

        <Face mood={mood} />
        <Extras mood={mood} />
      </Svg>
    </Animated.View>
  );
}

function Face({ mood }: { mood: VoxMood }) {
  if (mood === 'celebrate') {
    return (
      <G>
        <Path d="M70 88c3-9 15-9 18 0M112 88c3-9 15-9 18 0" {...limb} strokeWidth={6} />
        <Path d="M84 102h32c0 11-7 18-16 18s-16-7-16-18z" fill={INK} />
        <Path d="M91 115c4-4 14-4 18 0-5 6-13 6-18 0z" fill="#FF9270" />
      </G>
    );
  }

  if (mood === 'rest') {
    return (
      <G>
        <Path d="M70 84c3 8 15 8 18 0M112 84c3 8 15 8 18 0" {...limb} strokeWidth={6} />
        <Path d="M92 107c4 5 12 5 16 0" {...limb} strokeWidth={5} />
      </G>
    );
  }

  // Lendo, ele olha para o livro; pensando, para cima.
  const look = mood === 'read' ? 4 : mood === 'think' ? -4 : 0;

  return (
    <G>
      <Ellipse cx={79} cy={84} rx={10} ry={12} fill={INK} />
      <Ellipse cx={121} cy={84} rx={10} ry={12} fill={INK} />
      <Circle cx={82} cy={80 + look} r={4} fill="#fff" />
      <Circle cx={124} cy={80 + look} r={4} fill="#fff" />
      {mood === 'think' ? (
        <Path d="M93 108h14" {...limb} strokeWidth={5} />
      ) : (
        <Path d="M88 104c5 9 19 9 24 0" {...limb} strokeWidth={5} />
      )}
    </G>
  );
}

function Extras({ mood }: { mood: VoxMood }) {
  if (mood === 'read') {
    return (
      <G>
        <Path d="M100 128c-14-10-34-12-50-8v42c16-4 36-2 50 8z" fill="#fff" />
        <Path d="M100 128c14-10 34-12 50-8v42c-16-4-36-2-50 8z" fill={colors.primaryLight} />
        <Path
          d="M62 133c10-1 19 1 27 5M62 145c10-1 19 1 27 5M138 133c-10-1-19 1-27 5M138 145c-10-1-19 1-27 5"
          stroke={colors.primary}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M100 128c-14-10-34-12-50-8v42c16-4 36-2 50 8 14-10 34-12 50-8v-42c-16-4-36-2-50 8zv42"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
          fill="none"
        />
        <Circle cx={48} cy={140} r={8} fill={INK} />
        <Circle cx={152} cy={140} r={8} fill={INK} />
      </G>
    );
  }

  if (mood === 'listen') {
    return (
      <G>
        <Path d="M36 84C34 42 62 14 100 14s66 28 64 70" {...limb} strokeWidth={9} />
        <Rect x={24} y={74} width={22} height={38} rx={11} fill={colors.primary} />
        <Rect x={154} y={74} width={22} height={38} rx={11} fill={colors.primary} />
      </G>
    );
  }

  if (mood === 'celebrate') {
    return (
      <G>
        <Rect
          x={50}
          y={8}
          width={9}
          height={15}
          rx={3}
          fill="#FF8A65"
          transform="rotate(-25 54 15)"
        />
        <Rect
          x={142}
          y={6}
          width={9}
          height={15}
          rx={3}
          fill="#7CE0B0"
          transform="rotate(30 146 13)"
        />
        <Circle cx={98} cy={11} r={6} fill={colors.primary} />
        <Circle cx={12} cy={80} r={5} fill="#7CE0B0" />
        <Circle cx={188} cy={82} r={5} fill="#FF8A65" />
      </G>
    );
  }

  if (mood === 'rest') {
    return (
      <Path
        d="M150 40h16l-16 18h16M172 16h12l-12 14h12"
        stroke="#8FB2FF"
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    );
  }

  if (mood === 'think') {
    return (
      <G>
        <Path d="M156 112c10 8 6 22-8 20-12-1-20-6-26-8" {...limb} />
        <Circle cx={170} cy={44} r={6} fill={colors.primary} />
        <Circle cx={184} cy={24} r={9} fill={colors.primary} />
      </G>
    );
  }

  return null;
}
