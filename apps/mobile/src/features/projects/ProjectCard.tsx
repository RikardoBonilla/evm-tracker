import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Project } from '../../api/api.types';
import { Button } from '../../components/Button';
import { colors, fontSize, fontWeight, radius, sizes, spacing } from '../../theme';

interface ProjectCardProps {
  project: Project;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, onOpen, onEdit, onDelete }: ProjectCardProps) {
  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="link" onPress={onOpen} style={styles.info}>
        <Text style={styles.name}>{project.name}</Text>
        {project.description ? <Text style={styles.description}>{project.description}</Text> : null}
        <Text style={styles.open}>Open dashboard ›</Text>
      </Pressable>
      <View style={styles.actions}>
        <Button label="Edit" variant="secondary" onPress={onEdit} />
        <Button label="Delete" variant="danger" onPress={onDelete} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  info: { gap: spacing.xs },
  name: { fontSize: fontSize.label, fontWeight: fontWeight.bold, color: colors.text },
  description: { fontSize: fontSize.body, color: colors.textMuted },
  open: { fontSize: fontSize.body, color: colors.primary, fontWeight: fontWeight.semibold },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
