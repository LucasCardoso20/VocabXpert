import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

interface Props {
  /** "day" usa tons claros; "blue" fica sobre o azul da marca. */
  tone?: 'day' | 'blue';
}

/** Letras de vários alfabetos, soltas no céu como balões. */
const LETTERS = [
  { char: 'A', x: 46, y: 62, rotate: -10, fill: '#FF9F80' },
  { char: 'ñ', x: 322, y: 50, rotate: 9, fill: '#8BE6BB' },
  { char: '語', x: 346, y: 112, rotate: -7, fill: '#C9BBFF' },
];

/** Paisagem de fundo, presa na base do espaço em que é colocada. */
export default function Scenery({ tone = 'day' }: Props) {
  const isBlue = tone === 'blue';
  const back = isBlue ? '#3B76F2' : '#D8E5FF';
  const middle = isBlue ? '#1D4FD0' : '#BCD2FF';
  const front = isBlue ? '#173FAE' : '#93B5FB';
  const cloud = isBlue ? 'rgba(255,255,255,0.16)' : '#FFFFFF';

  return (
    <View
      style={styles.fill}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
    >
      <Svg width="100%" height="100%" viewBox="0 0 390 240" preserveAspectRatio="xMidYMax slice">
        <Path
          d="M96 66h46a13 13 0 0 0 0-26 9 9 0 0 0-5 1 20 20 0 0 0-37 3 11 11 0 0 0-4 22z"
          fill={cloud}
        />
        <Path d="M228 92h36a10 10 0 0 0 0-20h-4a15 15 0 0 0-28 2 9 9 0 0 0-4 18z" fill={cloud} />

        <Path d="M0 176c52-44 104-44 158-10s130 18 232-38v112H0z" fill={back} />
        <Path d="M0 208c70-34 128-22 186-4s126 6 204-34v70H0z" fill={middle} />
        <Path d="M0 232c96-24 236-22 390-6v14H0z" fill={front} />

        {/* Pés de planta com folhas em forma de balão */}
        <G stroke={front} strokeWidth={4} strokeLinecap="round">
          <Path d="M36 214v-34M352 200v-40" fill="none" />
        </G>
        <Circle cx={36} cy={172} r={13} fill={colors.sun} />
        <Circle cx={352} cy={152} r={15} fill="#8BE6BB" />
        <Circle cx={366} cy={176} r={8} fill="#8BE6BB" />

        {LETTERS.map(({ char, x, y, rotate, fill }) => (
          <G key={char} transform={`translate(${x} ${y}) rotate(${rotate})`}>
            <Rect x={-19} y={-19} width={38} height={38} rx={12} fill={fill} />
            <Path d="M-9 17l-3 11 13-10z" fill={fill} />
            <SvgText
              x={0}
              y={8}
              textAnchor="middle"
              fontSize={22}
              fontFamily={fonts.display}
              fill={colors.ink}
            >
              {char}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { ...StyleSheet.absoluteFillObject } });
