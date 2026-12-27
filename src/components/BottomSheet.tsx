import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type BottomSheetProps = {
  visible: boolean;
  onClose(): void;
  closeLabel: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  keyboardAware?: boolean;
  customSurface?: boolean;
  inline?: boolean;
  initialHeightRatio?: number;
  onExpandedChange?(expanded: boolean): void;
};

export default function BottomSheet({
  visible,
  onClose,
  closeLabel,
  children,
  style,
  keyboardAware = false,
  customSurface = false,
  inline = false,
  initialHeightRatio,
  onExpandedChange,
}: BottomSheetProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [availableHeight, setAvailableHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotionRef = useRef(false);
  const translation = useRef(new Animated.Value(0)).current;
  const sheetHeight = useRef(new Animated.Value(0)).current;
  const dragStart = useRef(0);
  const expandedHeightRef = useRef(0);
  const collapsedHeightRef = useRef(0);
  const closeRef = useRef(onClose);
  const expandedChangeRef = useRef(onExpandedChange);
  closeRef.current = onClose;
  expandedChangeRef.current = onExpandedChange;
  expandedHeightRef.current = windowHeight * 0.9;
  collapsedHeightRef.current = collapsedHeight;

  useEffect(() => {
    if (visible) {
      setCollapsedHeight(0);
      setExpanded(false);
      expandedChangeRef.current?.(false);
      translation.setValue(0);
      collapsedHeightRef.current = 0;
    }
  }, [visible, translation]);

  function settleHeight(target: number) {
    const safeTarget = Math.max(collapsedHeightRef.current, target);
    const nextExpanded = safeTarget > collapsedHeightRef.current + 1;
    setExpanded(nextExpanded);
    expandedChangeRef.current?.(nextExpanded);
    if (reduceMotionRef.current) {
      sheetHeight.setValue(safeTarget);
    } else {
      Animated.spring(sheetHeight, {
        toValue: safeTarget,
        useNativeDriver: false,
        bounciness: 0,
      }).start();
    }
  }

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) {
        reduceMotionRef.current = enabled;
        setReduceMotion(enabled);
      }
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      reduceMotionRef.current = enabled;
      setReduceMotion(enabled);
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const gesture = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, state) => Math.abs(state.dy) > 10 && Math.abs(state.dy) > Math.abs(state.dx),
    onPanResponderGrant: () => {
      sheetHeight.stopAnimation((height) => {
        dragStart.current = height;
      });
    },
    onPanResponderMove: (_, state) => {
      const target = dragStart.current - state.dy;
      const min = collapsedHeightRef.current;
      const max = Math.max(min, expandedHeightRef.current);
      sheetHeight.setValue(Math.max(min, Math.min(max, target)));
      translation.setValue(Math.max(0, min - target));
    },
    onPanResponderRelease: (_, state) => {
      const distanceToCollapsed = Math.max(0, dragStart.current - collapsedHeightRef.current);
      if (state.dy > distanceToCollapsed + 75) {
        closeRef.current();
      } else {
        const distance = Math.max(0, expandedHeightRef.current - collapsedHeightRef.current);
        const current = Math.max(collapsedHeightRef.current, dragStart.current - state.dy);
        const shouldExpand = Math.abs(state.vy) > 0.4
          ? state.vy < 0
          : current > collapsedHeightRef.current + distance / 2;
        settleHeight(shouldExpand ? expandedHeightRef.current : collapsedHeightRef.current);
        if (reduceMotionRef.current) {
          translation.setValue(0);
        } else {
          Animated.spring(translation, { toValue: 0, useNativeDriver: false }).start();
        }
      }
    },
    onPanResponderTerminate: () => {
      settleHeight(dragStart.current);
      if (reduceMotionRef.current) {
        translation.setValue(0);
      } else {
        Animated.spring(translation, { toValue: 0, useNativeDriver: false }).start();
      }
    },
  })).current;

  const surface = customSurface ? children : (
    <Animated.View
      onLayout={(event) => {
        if (collapsedHeightRef.current !== 0) return;
        const height = initialHeightRatio === undefined
          ? event.nativeEvent.layout.height
          : Math.min(windowHeight * 0.9, windowHeight * initialHeightRatio);
        if (height <= 0) return;
        collapsedHeightRef.current = height;
        sheetHeight.setValue(height);
        setCollapsedHeight(height);
      }}
      style={[
        styles.surface,
        availableHeight > 0 && { maxHeight: Math.min(windowHeight * 0.9, availableHeight * 0.95) },
        style,
        initialHeightRatio !== undefined && collapsedHeight === 0 && {
          height: Math.min(windowHeight * 0.9, windowHeight * initialHeightRatio),
        },
        collapsedHeight > 0 && { height: sheetHeight },
        { transform: [{ translateY: translation }] },
      ]}
    >
      <View {...gesture.panHandlers}>
        <Pressable
          style={styles.handleTarget}
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Collapse sheet' : 'Expand sheet'}
          accessibilityState={{ expanded }}
          onPress={() => settleHeight(expanded ? collapsedHeight : expandedHeightRef.current)}
        >
          <View style={styles.handle} />
        </Pressable>
      </View>
      {children}
    </Animated.View>
  );

  const content = (
      <KeyboardAvoidingView
        style={inline ? styles.inlineOverlay : styles.overlay}
        behavior={keyboardAware ? (Platform.OS === 'ios' ? 'padding' : 'height') : undefined}
      >
        <Pressable
          style={styles.backdrop}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          onPress={onClose}
        />
        {customSurface ? surface : (
          <View
            style={styles.surfaceContainer}
            pointerEvents="box-none"
            onLayout={(event) => setAvailableHeight(event.nativeEvent.layout.height)}
          >
            {surface}
          </View>
        )}
      </KeyboardAvoidingView>
  );

  if (inline) return visible ? content : null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType={reduceMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  inlineOverlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  surfaceContainer: { flex: 1, justifyContent: 'flex-end' },
  surface: {
    flexShrink: 1,
    maxHeight: '90%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  handleTarget: { height: 32, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#e0dfeb' },
});
