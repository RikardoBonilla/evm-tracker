import { ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, fontWeight, radius, sizes, spacing } from '../theme';
import { Button } from './Button';

interface DialogProps {
  visible: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmVariant?: 'primary' | 'danger';
  busy?: boolean;
  error?: string;
  children: ReactNode;
}

/** A modal with a title, content and Cancel / confirm buttons. Works on web, unlike Alert. */
export function Dialog(props: DialogProps) {
  const { visible, title, confirmLabel, onConfirm, onCancel, busy, error, children } = props;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.actions}>
            <Button label="Cancel" variant="secondary" onPress={onCancel} disabled={busy} />
            <Button
              label={busy ? 'Saving…' : confirmLabel}
              variant={props.confirmVariant ?? 'primary'}
              onPress={onConfirm}
              disabled={busy}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: sizes.modalMaxWidth,
    maxHeight: '90%',
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.title, fontWeight: fontWeight.bold, color: colors.text },
  content: { gap: spacing.md },
  error: { color: colors.danger, fontSize: fontSize.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
});
