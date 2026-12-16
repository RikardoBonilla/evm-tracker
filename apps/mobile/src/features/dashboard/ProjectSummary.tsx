import { StyleSheet, View } from 'react-native';
import { PerformanceIndicators } from '../../api/api.types';
import {
  costStatusLabel,
  costStatusTone,
  scheduleStatusLabel,
  scheduleStatusTone,
} from '../../domain/status';
import { summaryMetrics } from '../../domain/summary-metrics';
import { spacing } from '../../theme';
import { HealthBanner } from './HealthBanner';
import { MetricTile } from './MetricTile';
import { StatusBadge } from './StatusBadge';

/** Health verdict, the CPI and SPI badges, and the 8 project amounts. */
export function ProjectSummary({ project }: { project: PerformanceIndicators }) {
  return (
    <View style={styles.summary}>
      <HealthBanner project={project} />
      <View style={styles.row}>
        <StatusBadge
          title="Cost (CPI)"
          indicator={project.costPerformanceIndex}
          tone={costStatusTone(project.costStatus)}
          label={costStatusLabel(project.costStatus)}
        />
        <StatusBadge
          title="Schedule (SPI)"
          indicator={project.schedulePerformanceIndex}
          tone={scheduleStatusTone(project.scheduleStatus)}
          label={scheduleStatusLabel(project.scheduleStatus)}
        />
      </View>
      <View style={styles.row}>
        {summaryMetrics(project).map((metric) => (
          <MetricTile key={metric.label} {...metric} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
