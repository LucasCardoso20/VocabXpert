import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

interface Props {
  children: string;
  size?: number;
}

/** Trecho de título grifado com marca-texto, um pouco torto. */
export default function Highlight({ children, size = 34 }: Props) {
  return (
    <View style={[styles.marker, { borderRadius: size * 0.3, paddingHorizontal: size * 0.32 }]}>
      <Text style={[styles.text, { fontSize: size, lineHeight: size * 1.25 }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignSelf: 'flex-start',
    backgroundColor: colors.sun,
    transform: [{ rotate: '-1.5deg' }],
  },
  text: { fontFamily: fonts.display, color: colors.ink, letterSpacing: -0.5 },
});
