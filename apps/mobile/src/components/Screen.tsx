import { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { sizes, spacing } from '../theme';

/** Scrollable page content, centered and limited in width on large screens. */
export function Screen({ children }: { children: ReactNode }) {
  return <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>;
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
});
