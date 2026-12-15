import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '../theme';

export default function ProjectsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Projects</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  text: { color: colors.text, fontSize: fontSize.title },
});
