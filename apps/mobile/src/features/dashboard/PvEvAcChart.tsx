import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActivityIndicators } from '../../api/api.types';
import { barLabel, barRatio, CHART_SERIES, chartMaximum, ChartValueKey } from '../../domain/chart';
import { colors, fontSize, radius, sizes, spacing } from '../../theme';

const SERIES_COLORS: Record<ChartValueKey, string> = {
  plannedValue: colors.plannedValue,
  earnedValue: colors.earnedValue,
  actualCost: colors.actualCost,
};

/** The tallest bar leaves room above it for its label. */
const MAX_BAR_HEIGHT = sizes.chartHeight - sizes.chartLabelHeight;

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

function Bar({
  value,
  maximum,
  color,
  label,
}: {
  value: number;
  maximum: number;
  color: string;
  label: string;
}) {
  return (
    <View accessibilityLabel={`${label}: ${barLabel(value)}`} style={styles.slot}>
      <Text numberOfLines={1} style={styles.value}>
        {barLabel(value)}
      </Text>
      <View
        style={[
          styles.bar,
          { height: barRatio(value, maximum) * MAX_BAR_HEIGHT, backgroundColor: color },
        ]}
      />
    </View>
  );
}

/** Three bars per activity. EV below PV: behind schedule. AC above EV: over budget. */
export function PvEvAcChart({ activities }: { activities: ActivityIndicators[] }) {
  const maximum = chartMaximum(activities);
  return (
    <View style={styles.chart}>
      <Legend />
      <ScrollView horizontal contentContainerStyle={styles.groups}>
        {activities.map((activity) => (
          <View key={activity.activityId} style={styles.group}>
            <View style={styles.bars}>
              {CHART_SERIES.map(({ key, label }) => (
                <Bar
                  key={key}
                  value={activity[key]}
                  maximum={maximum}
                  color={SERIES_COLORS[key]}
                  label={`${activity.name} ${label}`}
                />
              ))}
            </View>
            <Text numberOfLines={2} style={styles.groupLabel}>
              {activity.name}
            </Text>
          </View>
        ))}
      </ScrollView>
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
    flexGrow: 1,
    justifyContent: 'space-around',
    gap: spacing.xl,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  group: { alignItems: 'center', gap: spacing.xs },
  bars: { height: sizes.chartHeight, flexDirection: 'row', alignItems: 'flex-end' },
  slot: { width: sizes.chartBarSlotWidth, alignItems: 'center', gap: spacing.xs },
  value: { color: colors.text, fontSize: fontSize.tiny },
  bar: {
    width: sizes.chartBarWidth,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  groupLabel: { color: colors.textMuted, fontSize: fontSize.caption, textAlign: 'center' },
});
