import { useEffect, useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

export default function SwipeExpense({ children, onEdit, onDelete, open, hint, onOpenChange, itemLabel = 'expense' }: {
  children: React.ReactNode;
  itemLabel?: string;
  open: boolean;
  hint: boolean;
  onOpenChange(open: boolean): void;
  onEdit(): void;
  onDelete(): void;
}) {
  const offset = useRef(new Animated.Value(open && !hint ? -88 : 0)).current;
  const openRef = useRef(open);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const dragStartOpen = useRef(false);

  useEffect(() => {
    openRef.current = open;
    if (!open || hint) Animated.spring(offset, { toValue: open ? -88 : 0, useNativeDriver: true }).start();
  }, [open, hint, offset]);

  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
    onPanResponderGrant: () => {
      dragStartOpen.current = openRef.current;
      offset.stopAnimation();
      onOpenChangeRef.current(true);
    },
    onPanResponderMove: (_, gesture) => offset.setValue(Math.min(0, Math.max(-88, (dragStartOpen.current ? -88 : 0) + gesture.dx))),
    onPanResponderRelease: (_, gesture) => {
      const next = (dragStartOpen.current ? -88 : 0) + gesture.dx < -44;
      openRef.current = next;
      onOpenChangeRef.current(next);
      Animated.spring(offset, { toValue: next ? -88 : 0, useNativeDriver: true }).start();
    },
    onPanResponderTerminate: () => Animated.spring(offset, { toValue: openRef.current ? -88 : 0, useNativeDriver: true }).start(),
  })).current;

  return (
    <View style={styles.container}>
      <Pressable accessibilityElementsHidden={!open} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} accessibilityRole="button" accessibilityLabel={`Delete ${itemLabel}`} onPress={onDelete} style={styles.delete}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
      <Animated.View style={{ transform: [{ translateX: offset }], backgroundColor: 'white' }} {...pan.panHandlers}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${itemLabel}`} accessibilityActions={[{ name: 'delete', label: `Delete ${itemLabel}` }]}
          onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'delete') onDelete(); }}
          onPress={() => { if (open) onOpenChange(false); else onEdit(); }}>
          {children}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { overflow: 'hidden' },
  delete: { position: 'absolute', right: 0, top: 4, bottom: 4, width: 80, borderRadius: 10, backgroundColor: '#ac2046', alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: 'white', fontWeight: '600' },
});
