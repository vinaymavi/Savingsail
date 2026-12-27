import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import BottomSheet from './components/BottomSheet';
import Toggle from './components/Toggle';
import { disableAutomaticBackup, enableAutomaticBackup, readBackupConfiguration, type BackupConfiguration } from './backupConfiguration';
import { readMockBackup, restoreMockBackup, runMockBackup, subscribeBackupProgress, type BackupProgress } from './backupMock';
import type { BackupFrequency } from './backupSchedule';

const options: { value: BackupFrequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'two_weeks', label: 'Every two weeks' },
  { value: 'monthly', label: 'Monthly' },
];

type Props = { database: SQLiteDatabase | null; hapticFeedbackEnabled: boolean; onRestored(): Promise<void> };

export default function BackupScreen({ database, hapticFeedbackEnabled, onRestored }: Props) {
  const [config, setConfig] = useState<BackupConfiguration | null>(null);
  const [frequencyVisible, setFrequencyVisible] = useState(false);
  const [selected, setSelected] = useState<BackupFrequency | null>(null);
  const [restoreVisible, setRestoreVisible] = useState(false);
  const [backupDate, setBackupDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState<BackupProgress | null>(null);
  const [progressVisible, setProgressVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const animatedProgress = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(1)).current;
  const successScale = useRef(new Animated.Value(0.7)).current;
  const isTest = database?.databasePath.endsWith('/savingsail-test-data.db') ?? false;

  const refresh = useCallback(async () => {
    if (database && !isTest) setConfig(await readBackupConfiguration(database));
  }, [database, isTest]);

  useEffect(() => { refresh().catch(() => setMessage('Could not load backup settings.')); }, [refresh]);

  useEffect(() => subscribeBackupProgress((update) => {
    setProgress(update);
    if (!update.error && update.percent < 100) setProgressVisible(true);
    if (update.percent === 100 || update.error) void refresh().catch(() => {});
  }), [refresh]);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (active) setReduceMotion(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { active = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    const value = progress?.percent ?? 0;
    if (reduceMotion || value === 0) {
      animatedProgress.setValue(value);
      return;
    }
    const animation = Animated.timing(animatedProgress, { toValue: value, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [animatedProgress, progress?.percent, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !progressVisible || progress?.percent !== 66 || progress.error) {
      progressOpacity.setValue(1);
      return;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(progressOpacity, { toValue: 0.55, duration: 700, useNativeDriver: false }),
      Animated.timing(progressOpacity, { toValue: 1, duration: 700, useNativeDriver: false }),
    ]));
    animation.start();
    return () => { animation.stop(); progressOpacity.setValue(1); };
  }, [progressOpacity, progressVisible, progress?.percent, progress?.error, reduceMotion]);

  useEffect(() => {
    if (progress?.percent !== 100 || progress.error) {
      successScale.setValue(0.7);
      return;
    }
    if (reduceMotion) {
      successScale.setValue(1);
      return;
    }
    successScale.setValue(0.7);
    const animation = Animated.spring(successScale, { toValue: 1, useNativeDriver: true, damping: 14, stiffness: 180, mass: 1 });
    animation.start();
    return () => animation.stop();
  }, [progress?.percent, progress?.error, reduceMotion, successScale]);

  async function backup() {
    if (!database) return;
    setBusy(true);
    setMessage('Preparing mock backup…');
    try {
      await runMockBackup(database);
      setMessage('Mock backup saved on this device.');
    } catch {
      setMessage('Mock backup failed. Please try again.');
    } finally {
      await refresh();
      setBusy(false);
    }
  }

  async function applyFrequency() {
    if (!database || !selected) return;
    setFrequencyVisible(false);
    setBusy(true);
    try {
      await enableAutomaticBackup(database, selected, new Date());
      await refresh();
      await backup();
    } catch {
      setMessage('Could not update backup settings.');
    } finally {
      await refresh();
      setBusy(false);
    }
  }

  async function startRestore() {
    if (!database) return;
    setBusy(true);
    try {
      const snapshot = await readMockBackup();
      if (!snapshot) { setMessage('No mock backup found.'); return; }
      setBackupDate(snapshot.createdAt);
      setRestoreVisible(true);
    } catch {
      setMessage('Could not open the mock backup.');
    } finally {
      setBusy(false);
    }
  }

  function confirmRestore() {
    if (!database) return;
    setRestoreVisible(false);
    Alert.alert('Replace current data?', 'Restoring this backup will replace all Savingsail data currently on this device. This action can’t be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Replace data', style: 'destructive', onPress: () => {
          setBusy(true);
          restoreMockBackup(database).then(onRestored).then(() => setMessage('Mock backup restored. Automatic backup is off.'))
            .catch(() => setMessage('Could not restore the mock backup.'))
            .finally(() => { refresh().finally(() => setBusy(false)); });
        } },
    ]);
  }

  const disabled = !database || isTest || busy || !config;
  return (
    <View style={styles.content}>
      <Text style={styles.notice}>Mock backup: stored only on this device, not in iCloud.</Text>
      {isTest ? <Text style={styles.notice}>Switch to your normal database to use this mock flow.</Text> : null}
      <View style={styles.row}>
        <Text style={styles.label}>Automatic backup</Text>
        <Toggle label="Automatic backup" value={!!config?.enabled} disabled={disabled} onChange={(value) => {
          if (hapticFeedbackEnabled) {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          }
          if (value) { setSelected(null); setFrequencyVisible(true); }
          else if (database) disableAutomaticBackup(database).then(refresh).catch(() => setMessage('Could not update backup settings.'));
        }} />
      </View>
      <Pressable accessibilityRole="button" disabled={disabled || !config?.enabled} onPress={() => { setSelected(config?.frequency ?? null); setFrequencyVisible(true); }} style={[styles.row, (!config?.enabled || disabled) && styles.disabled]}>
        <Text style={styles.label}>Backup frequency</Text>
        <Text style={styles.detail}>{config?.enabled ? options.find((option) => option.value === config.frequency)?.label ?? 'Choose' : 'Choose'} ›</Text>
      </Pressable>
      <View style={styles.row}>
        <Text style={styles.label}>Last mock backup</Text>
        <Text style={styles.detail}>{config?.last_success_at ? new Date(config.last_success_at).toLocaleString() : 'No backup yet'}</Text>
      </View>
      {config?.status === 'failed' && <Text accessibilityRole="alert" style={styles.notice}>The last mock backup failed. It will retry when you return to the app if automatic backup is on.</Text>}
      {(config?.status === 'pending' || config?.status === 'in_progress') && <Text style={styles.notice}>Mock backup pending or in progress.</Text>}
      <Pressable accessibilityRole="button" disabled={disabled} onPress={backup} style={[styles.row, disabled && styles.disabled]}><Text style={styles.label}>Backup now</Text><Text style={styles.detail}>›</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={startRestore} style={[styles.row, disabled && styles.disabled]}><Text style={styles.label}>Restore backup</Text><Text style={styles.detail}>›</Text></Pressable>
      {!!message && <Text accessibilityRole="alert" style={styles.notice}>{message}</Text>}
      <Text style={styles.notice}>Your backup contains your Savingsail financial data. iCloud storage is not connected in this build.</Text>
      <BottomSheet visible={frequencyVisible} onClose={() => setFrequencyVisible(false)} closeLabel="Close backup frequency">
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.headerSide} />
            <Text accessibilityRole="header" style={styles.frequencyHeading}>Backup frequency</Text>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: !selected }} disabled={!selected} onPress={applyFrequency} style={[styles.headerSide, styles.headerDone]}>
              <Text style={[styles.done, !selected && styles.disabled]}>Done</Text>
            </Pressable>
          </View>
          {options.map((option) => (
            <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: selected === option.value }} onPress={() => setSelected(option.value)} style={styles.row}>
              <Text style={styles.label}>{option.label}</Text>
              <View accessibilityElementsHidden importantForAccessibility="no" style={[styles.checkbox, selected === option.value && styles.checkboxSelected]}>
                {selected === option.value && <Svg width={18} height={18} viewBox="0 0 20 20"><Path d="M4 10.5l4 4L16 5.5" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
              </View>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
      <BottomSheet visible={restoreVisible} onClose={() => setRestoreVisible(false)} closeLabel="Close restore selection">
        <View style={styles.sheet}>
          <Text accessibilityRole="header" style={styles.heading}>Restore backup</Text>
          <Text style={styles.notice}>Choose the mock backup on this device.</Text>
          <Pressable accessibilityRole="button" onPress={confirmRestore} style={styles.row}>
            <View><Text style={styles.label}>This device · mock backup</Text><Text style={styles.notice}>{backupDate ? new Date(backupDate).toLocaleString() : ''}</Text></View>
            <Text style={styles.detail}>›</Text>
          </Pressable>
        </View>
      </BottomSheet>
      <BottomSheet visible={progressVisible} onClose={() => setProgressVisible(false)} closeLabel="Close backup progress">
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={styles.headerSide} />
            <Text accessibilityRole="header" style={styles.frequencyHeading}>Mock backup</Text>
            <View style={[styles.headerSide, styles.headerDone]}>
              {(progress?.percent === 100 || progress?.error) && (
                <Pressable accessibilityRole="button" onPress={() => setProgressVisible(false)}>
                  <Text style={styles.done}>Done</Text>
                </Pressable>
              )}
            </View>
          </View>
          <Text accessibilityRole={progress?.error ? 'alert' : 'text'} style={styles.progressSubtitle}>{progress?.label ?? 'Preparing backup…'}</Text>
          {progress?.percent === 100 && !progress.error ? (
            <View style={styles.successContent}>
              <Animated.View style={[styles.successCheck, { transform: [{ scale: successScale }] }]} accessibilityLabel="Backup complete">
                <Svg width={32} height={32} viewBox="0 0 20 20"><Path d="M4 10.5l4 4L16 5.5" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
              </Animated.View>
            </View>
          ) : (
            <>
              <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: progress?.percent ?? 0 }} style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, { width: animatedProgress.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }), opacity: progressOpacity }]} />
              </View>
              <Text style={styles.detail}>{progress?.percent ?? 0}%</Text>
            </>
          )}
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  row: { minHeight: 56, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#d9dcef', backgroundColor: '#f8faff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: '#22205c', fontSize: 15, fontWeight: '600', flex: 1 },
  detail: { color: '#66667a', fontSize: 14 },
  notice: { color: '#66667a', fontSize: 13, lineHeight: 19 },
  sheet: { paddingHorizontal: 20, paddingBottom: 36, gap: 12 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  headerSide: { width: 56 },
  headerDone: { alignItems: 'flex-end' },
  frequencyHeading: { flex: 1, textAlign: 'center', color: '#22205c', fontSize: 20, fontWeight: '700' },
  checkbox: { width: 24, height: 24, borderWidth: 1, borderColor: '#66667a', borderRadius: 5, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { borderColor: '#6654e8', backgroundColor: '#6654e8' },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: '#e2e1ee', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: '#6654e8' },
  progressSubtitle: { color: '#66667a', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  successContent: { alignItems: 'center', gap: 16, paddingVertical: 20 },
  successCheck: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#1C9B65', alignItems: 'center', justifyContent: 'center' },
  heading: { color: '#22205c', fontSize: 20, fontWeight: '700' },
  done: { color: '#6654e8', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.5 },
});
