import { Pressable, StyleSheet, View } from 'react-native';

type Props = {
  label: string;
  value: boolean;
  disabled?: boolean;
  onChange(value: boolean): void;
};

export default function Toggle({ label, value, disabled = false, onChange }: Props) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={styles.hitArea}
    >
      <View style={[styles.track, value && styles.trackActive, disabled && styles.disabled]}>
        <View style={[styles.thumb, value && styles.thumbActive]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: { minWidth: 56, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: '#d6def5', justifyContent: 'center', paddingHorizontal: 3 },
  trackActive: { backgroundColor: '#6654e8' },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', alignSelf: 'flex-start' },
  thumbActive: { alignSelf: 'flex-end' },
  disabled: { opacity: 0.5 },
});
