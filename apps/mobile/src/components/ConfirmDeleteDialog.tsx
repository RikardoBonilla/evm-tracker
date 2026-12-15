import { StyleSheet, Text } from 'react-native';
import { useSubmit } from '../hooks/use-submit';
import { colors, fontSize } from '../theme';
import { Dialog } from './Dialog';

interface ConfirmDeleteDialogProps {
  title: string;
  message: string;
  onDelete: () => Promise<void>;
  onClose: (deleted: boolean) => void;
}

/** Mounted only while open, so each time it starts clean. */
export function ConfirmDeleteDialog({
  title,
  message,
  onDelete,
  onClose,
}: ConfirmDeleteDialogProps) {
  const { busy, error, submit } = useSubmit();
  const confirm = async () => {
    if (await submit(onDelete)) {
      onClose(true);
    }
  };
  return (
    <Dialog
      visible
      title={title}
      confirmLabel="Delete"
      confirmVariant="danger"
      onConfirm={confirm}
      onCancel={() => onClose(false)}
      busy={busy}
      error={error}
    >
      <Text style={styles.message}>{message}</Text>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  message: { color: colors.text, fontSize: fontSize.body },
});
