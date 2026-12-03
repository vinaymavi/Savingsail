import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { replaceDeveloperTestData } from './database';
import { testScenarios, type TestScenario } from './fixtures';

type Props = {
  visible: boolean;
  database: SQLiteDatabase | null;
  isTestDatabase: boolean;
  onClose(): void;
  onSelectDatabase(test: boolean): Promise<void>;
  onDataChanged(): void;
};

export default function MoreSheet({
  visible,
  database,
  isTestDatabase,
  onClose,
  onSelectDatabase,
  onDataChanged,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function run(action: () => Promise<void>, success: string) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The operation failed.');
    } finally {
      setBusy(false);
    }
  }

  function confirmReplace(scenario?: TestScenario) {
    if (!database || !isTestDatabase) return;
    const title = scenario ? `Load ${scenario.name}?` : 'Clear test database?';
    Alert.alert(title, 'This replaces all expenses and tags in the test database.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: scenario ? 'Load' : 'Clear',
        style: 'destructive',
        onPress: () => {
          void run(async () => {
            await replaceDeveloperTestData(database, scenario?.tags ?? [], scenario?.expenses ?? []);
            onDataChanged();
          }, scenario ? 'Scenario loaded.' : 'Test database cleared.');
        },
      },
    ]);
  }

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.scrim} accessibilityLabel="Close More" onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>More</Text>
            <Pressable accessibilityRole="button" onPress={onClose}>
              <Text style={styles.action}>Done</Text>
            </Pressable>
          </View>
          {__DEV__ && (
            <ScrollView contentContainerStyle={styles.section}>
              <Text accessibilityRole="header" style={styles.heading}>Developer tools</Text>
              <Text style={styles.detail}>
                Active database: {database?.databasePath.split('/').pop() ?? 'Opening…'}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={busy || !database}
                style={styles.row}
                onPress={() => void run(
                  () => onSelectDatabase(!isTestDatabase),
                  isTestDatabase ? 'App database selected.' : 'Test database selected.',
                )}
              >
                <Text style={styles.action}>
                  {isTestDatabase ? 'Switch to app database' : 'Switch to test database'}
                </Text>
              </Pressable>
              {isTestDatabase && testScenarios().map((scenario) => (
                <Pressable
                  key={scenario.name}
                  accessibilityRole="button"
                  disabled={busy}
                  style={styles.row}
                  onPress={() => confirmReplace(scenario)}
                >
                  <Text style={styles.action}>Load {scenario.name}</Text>
                </Pressable>
              ))}
              {isTestDatabase && (
                <Pressable accessibilityRole="button" disabled={busy} style={styles.row} onPress={() => confirmReplace()}>
                  <Text style={styles.danger}>Clear test data</Text>
                </Pressable>
              )}
              {busy && <ActivityIndicator />}
              {message ? <Text accessibilityRole="alert" style={styles.detail}>{message}</Text> : null}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  sheet: {
    backgroundColor: '#fff',
    maxHeight: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 36,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 22, fontWeight: '700', color: '#22205c' },
  section: { gap: 8, marginTop: 24 },
  heading: { fontSize: 17, fontWeight: '600', color: '#22205c' },
  detail: { color: '#66667a', fontSize: 14 },
  row: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderColor: '#e0dfeb' },
  action: { color: '#4d3aaa', fontSize: 16, fontWeight: '600' },
  danger: { color: '#a01830', fontSize: 16, fontWeight: '600' },
});
