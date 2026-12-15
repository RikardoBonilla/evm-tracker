import { StyleSheet, Text, View } from 'react-native';
import { Tone } from '../../domain/status';
import { colors, fontSize, fontWeight, radius, sizes, spacing, toneColors } from '../../theme';

interface MetricTileProps {
  label: string;
  value: string;
  hint: string;
  /** Only variances have a tone; plain amounts stay neutral text. */
  tone?: Tone;
}

export function MetricTile({ label, value, hint, tone }: MetricTileProps) {
  const toneStyle = tone ? { color: toneColors[tone].strong } : undefined;
  return (
    <View style={[styles.tile, tone ? { backgroundColor: toneColors[tone].soft } : undefined]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, toneStyle]}>{value}</Text>
      <Text style={styles.hint}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: sizes.metricTileMinWidth,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  label: { color: colors.textMuted, fontSize: fontSize.caption, fontWeight: fontWeight.bold },
  value: { color: colors.text, fontSize: fontSize.title, fontWeight: fontWeight.bold },
  hint: { color: colors.textMuted, fontSize: fontSize.caption },
});
