import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, sizes, spacing } from '../theme';
import { Button } from './Button';

/** A full-width notice: errors in red with an optional retry, or plain information. */
export function Message({
  text,
  kind = 'info',
  onRetry,
}: {
  text: string;
  kind?: 'info' | 'error';
  onRetry?: () => void;
}) {
  return (
    <View style={[styles.box, kind === 'error' && styles.errorBox]}>
      <Text style={[styles.text, kind === 'error' && styles.errorText]}>{text}</Text>
      {onRetry ? <Button label="Try again" variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator style={styles.loading} color={colors.primary} size="large" />;
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  errorBox: { backgroundColor: colors.badSoft, borderColor: colors.bad },
  text: { color: colors.textMuted, fontSize: fontSize.body },
  errorText: { color: colors.bad },
  loading: { padding: spacing.xl },
});
