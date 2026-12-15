import { StyleSheet, Text, View } from 'react-native';
import { ActivityIndicators } from '../../api/api.types';
import { barRatio, CHART_SERIES, chartMaximum, ChartValueKey } from '../../domain/chart';
import { formatAmount } from '../../domain/format';
import { colors, fontSize, radius, sizes, spacing } from '../../theme';

const SERIES_COLORS: Record<ChartValueKey, string> = {
  plannedValue: colors.plannedValue,
  earnedValue: colors.earnedValue,
  actualCost: colors.actualCost,
};

function Legend() {
  return (
    <View style={styles.legend}>
      {CHART_SERIES.map(({ key, label }) => (
        <View key={key} style={styles.legendItem}>
          <View style={[styles.swatch, { backgroundColor: SERIES_COLORS[key] }]} />
          <Text style={styles.legendText}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

/** Three bars per activity. EV below PV: behind schedule. AC above EV: over budget. */
export function PvEvAcChart({ activities }: { activities: ActivityIndicators[] }) {
  const maximum = chartMaximum(activities);
  return (
    <View style={styles.chart}>
      <Legend />
      <View style={styles.groups}>
        {activities.map((activity) => (
          <View key={activity.activityId} style={styles.group}>
            <View style={styles.bars}>
              {CHART_SERIES.map(({ key, label }) => (
                <View
                  key={key}
                  accessibilityLabel={`${activity.name} ${label}: ${formatAmount(activity[key])}`}
                  style={[
                    styles.bar,
                    {
                      height: barRatio(activity[key], maximum) * sizes.chartHeight,
                      backgroundColor: SERIES_COLORS[key],
                    },
                  ]}
                />
              ))}
            </View>
            <Text numberOfLines={2} style={styles.groupLabel}>
              {activity.name}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: spacing.md },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: sizes.legendSwatch, height: sizes.legendSwatch, borderRadius: radius.sm },
  legendText: { color: colors.text, fontSize: fontSize.caption },
  groups: {
    flexDirection: 'row',
    gap: spacing.lg,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  group: { flex: 1, alignItems: 'center', gap: spacing.xs },
  bars: {
    height: sizes.chartHeight,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  bar: {
    width: sizes.chartBarWidth,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  groupLabel: { color: colors.textMuted, fontSize: fontSize.caption, textAlign: 'center' },
});
