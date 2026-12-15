import { StyleSheet, Text, View } from 'react-native';
import { Indicator } from '../../api/api.types';
import { formatIndex } from '../../domain/format';
import { Tone, unavailableReasonLabel } from '../../domain/status';
import {
  colors as appColors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  toneColors,
} from '../../theme';

interface StatusBadgeProps {
  title: string;
  indicator: Indicator;
  tone: Tone;
  label: string;
}

/** A big CPI or SPI badge: the index, what it means, and why when it is not available. */
export function StatusBadge({ title, indicator, tone, label }: StatusBadgeProps) {
  const colors = toneColors[tone];
  const reason = unavailableReasonLabel(indicator);
  return (
    <View style={[styles.badge, { backgroundColor: colors.strong }]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{formatIndex(indicator)}</Text>
      <Text style={styles.label}>{label}</Text>
      {reason ? <Text style={styles.reason}>{reason}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 0,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  title: { color: appColors.textOnColor, fontSize: fontSize.body, fontWeight: fontWeight.semibold },
  value: { color: appColors.textOnColor, fontSize: fontSize.headline, fontWeight: fontWeight.bold },
  label: { color: appColors.textOnColor, fontSize: fontSize.label, fontWeight: fontWeight.bold },
  reason: { color: appColors.textOnColor, fontSize: fontSize.body },
});
