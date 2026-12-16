import { StyleSheet, Text, View } from 'react-native';
import { PerformanceIndicators } from '../../api/api.types';
import { projectHealth } from '../../domain/project-health';
import { fontSize, fontWeight, radius, sizes, spacing, toneColors } from '../../theme';

/** The one-look answer: is this project doing well? */
export function HealthBanner({ project }: { project: PerformanceIndicators }) {
  const health = projectHealth(project);
  const tone = toneColors[health.tone];
  return (
    <View
      accessibilityRole="summary"
      style={[styles.banner, { backgroundColor: tone.soft, borderLeftColor: tone.strong }]}
    >
      <Text style={[styles.headline, { color: tone.strong }]}>{health.headline}</Text>
      <Text style={[styles.detail, { color: tone.strong }]}>{health.detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.md,
    borderLeftWidth: sizes.statusBorderWidth,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  headline: { fontSize: fontSize.headline, fontWeight: fontWeight.bold },
  detail: { fontSize: fontSize.label, fontWeight: fontWeight.semibold },
});
