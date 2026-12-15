import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Activity } from '../../api/api.types';
import { Button } from '../../components/Button';
import { ACTIVITY_COLUMNS, ActivityColumn, Cell } from '../../domain/activity-columns';
import { ActivityRow } from '../../domain/activity-rows';
import { colors, fontSize, fontWeight, sizes, spacing, toneColors } from '../../theme';

interface ActivitiesTableProps {
  rows: ActivityRow[];
  onEdit: (activity: Activity) => void;
  onDelete: (activity: Activity) => void;
}

const NAME_COLUMNS = ACTIVITY_COLUMNS.filter((column) => column.isName);
const VALUE_COLUMNS = ACTIVITY_COLUMNS.filter((column) => !column.isName);

function TableCell({ column, cell }: { column: ActivityColumn; cell: Cell }) {
  const tone = cell.tone ? toneColors[cell.tone] : undefined;
  const width = column.isName ? sizes.tableNameColumnWidth : sizes.tableColumnWidth;
  return (
    <View style={[styles.cell, { width }, tone && { backgroundColor: tone.soft }]}>
      <Text
        numberOfLines={1}
        style={[styles.text, !column.isName && styles.number, tone && { color: tone.strong }]}
      >
        {cell.text}
      </Text>
    </View>
  );
}

function Columns({ columns, rows }: { columns: ActivityColumn[]; rows: ActivityRow[] }) {
  return (
    <View>
      <View style={[styles.row, styles.header]}>
        {columns.map((column) => (
          <TableCell key={column.title} column={column} cell={{ text: column.title }} />
        ))}
      </View>
      {rows.map((row) => (
        <View key={row.activity.id} style={styles.row}>
          {columns.map((column) => (
            <TableCell key={column.title} column={column} cell={column.cell(row)} />
          ))}
        </View>
      ))}
    </View>
  );
}

function RowActions({ rows, onEdit, onDelete }: ActivitiesTableProps) {
  return (
    <View>
      <View style={[styles.row, styles.header]} />
      {rows.map(({ activity }) => (
        <View key={activity.id} style={[styles.row, styles.actions]}>
          <Button label="Edit" variant="secondary" onPress={() => onEdit(activity)} />
          <Button label="Delete" variant="danger" onPress={() => onDelete(activity)} />
        </View>
      ))}
    </View>
  );
}

/**
 * The activity name stays pinned on the left while the 12 number columns scroll sideways,
 * so on a phone every number can still be traced back to its activity.
 */
export function ActivitiesTable(props: ActivitiesTableProps) {
  return (
    <View style={styles.table}>
      <View style={styles.pinned}>
        <Columns columns={NAME_COLUMNS} rows={props.rows} />
      </View>
      <ScrollView horizontal>
        <Columns columns={VALUE_COLUMNS} rows={props.rows} />
        <RowActions {...props} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  table: { flexDirection: 'row', backgroundColor: colors.surface },
  pinned: { borderRightWidth: sizes.borderWidth, borderRightColor: colors.border },
  row: {
    flexDirection: 'row',
    height: sizes.tableRowHeight,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  header: { backgroundColor: colors.background },
  cell: { paddingHorizontal: spacing.sm, justifyContent: 'center' },
  text: { color: colors.text, fontSize: fontSize.body },
  number: { textAlign: 'right', fontWeight: fontWeight.semibold },
  actions: { gap: spacing.sm, paddingHorizontal: spacing.sm, alignItems: 'center' },
});
