import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewProps } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Svg, { Path } from 'react-native-svg';
import type { SQLiteDatabase } from 'expo-sqlite';
import { readTags, type Tag } from './database';
import { tagAppearance } from './expenseIcons';
import RecurringExpenses from './RecurringExpenses';
import BackupScreen from './BackupScreen';
import Toggle from './components/Toggle';
import type { AppSettings } from './settings';

type Props = {
  database: SQLiteDatabase | null;
  revision: number;
  settings: AppSettings;
  settingsDisabled: boolean;
  settingsError: string;
  onSettingChange(key: keyof AppSettings, value: boolean): void;
  navigationScrollProps: Pick<ScrollViewProps, 'onScroll' | 'onScrollBeginDrag' | 'onScrollEndDrag' | 'scrollEventThrottle'>;
  onDeveloperOptions(): void;
  onRecurringChanged(): void;
  onBackupRestored(): Promise<void>;
  onCreateTag(): void;
  onEditTag(tag: Tag): void;
};

type Page = 'more' | 'tags' | 'recurring' | 'reports' | 'backup' | 'settings' | 'about';

const appVersion: string = require('../app.json').expo.version;

const pageTitles: Record<Exclude<Page, 'more'>, string> = {
  tags: 'Tags',
  recurring: 'Recurring expenses',
  reports: 'Reports & Export',
  backup: 'Backup & Restore',
  settings: 'App Settings',
  about: 'About',
};

function InformationRow({ title, detail, value, showChevron = false }: {
  title: string;
  detail?: string;
  value?: string;
  showChevron?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.infoContent}>
        <Text style={styles.label}>{title}</Text>
        {detail ? <Text style={styles.rowDetail}>{detail}</Text> : null}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {showChevron ? <Text style={styles.chevron}>›</Text> : null}
    </View>
  );
}

export default function MoreScreen({ database, revision, onDeveloperOptions, onCreateTag, onEditTag, onRecurringChanged, onBackupRestored, settings, settingsDisabled, settingsError, onSettingChange, navigationScrollProps }: Props) {
  const [page, setPage] = useState<Page>('more');
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (page !== 'tags' || !database) return;
    let active = true;
    setLoading(true);
    setError('');
    readTags(database).then((result) => {
      if (active) setTags(result);
    }).catch(() => {
      if (active) setError('Could not load tags.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [database, page, revision]);

  if (page === 'more') {
    const destinations = [
      { label: 'Tags', page: 'tags' as const },
      { label: 'Recurring expenses', page: 'recurring' as const },
      { label: 'Reports & Export', page: null },
      { label: 'Backup & Restore', page: 'backup' as const },
      { label: 'App Settings', page: 'settings' as const },
      { label: 'About', page: 'about' as const },
    ];
    return (
      <ScrollView contentContainerStyle={styles.content} {...navigationScrollProps}>
        <Text accessibilityRole="header" style={styles.title}>More</Text>
        <View style={styles.rows}>
          {destinations.map((destination) => (
            <Pressable
              key={destination.label}
              accessibilityRole="button"
              accessibilityState={{ disabled: !destination.page }}
              disabled={!destination.page}
              onPress={() => destination.page && setPage(destination.page)}
              style={[styles.row, !destination.page && { opacity: 0.45 }]}
            >
              <Text style={styles.label}>{destination.label}</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
          {__DEV__ && (
            <Pressable accessibilityRole="button" onPress={onDeveloperOptions} style={styles.row}>
              <Text style={styles.label}>Developer options</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    );
  }

  if (page === 'recurring') {
    return <RecurringExpenses database={database} revision={revision} onBack={() => setPage('more')} onChanged={onRecurringChanged} navigationScrollProps={navigationScrollProps} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.content} {...navigationScrollProps}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to More" onPress={() => setPage('more')} style={styles.back}>
          <View style={styles.backCircle}>
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path d="M15 5L8 12L15 19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </View>
        </Pressable>
        <View style={styles.titleRow}>
          <Text accessibilityRole="header" style={styles.headerTitle}>
            {pageTitles[page]}
          </Text>
          {page === 'tags' && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create tag"
              onPress={onCreateTag}
              style={styles.add}
            >
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path d="M12 5V19M5 12H19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" />
              </Svg>
            </Pressable>
          )}
        </View>
      </View>
      {page === 'tags' ? (
        <View style={styles.rows}>
          {!database || loading ? <ActivityIndicator accessibilityLabel="Loading tags" /> : null}
          {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          {database && !loading && !error && tags.length === 0 ? (
            <Text style={styles.empty}>No tags yet.</Text>
          ) : null}
          {!loading && !error && tags.map((tag) => {
            const appearance = tagAppearance(tag);
            return (
              <Pressable key={tag.id} accessibilityRole="button" accessibilityLabel={`Edit ${tag.name}`} onPress={() => onEditTag(tag)} style={styles.row}>
                <View style={styles.tagInfo}>
                  <View style={[styles.icon, { backgroundColor: appearance.background }]}>
                    {Platform.OS === 'ios' && (
                      <SymbolView name={appearance.icon} tintColor={appearance.color} size={20} style={styles.symbol} />
                    )}
                  </View>
                  <Text style={styles.label}>{tag.name}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            );
          })}
        </View>
      ) : page === 'reports' ? (
        <View style={styles.rows}>
          <Text style={styles.sectionTitle}>Reports</Text>
          <InformationRow title="Last 7 days" showChevron />
          <InformationRow title="Last 1 month" showChevron />
          <InformationRow title="Last 1 year" showChevron />
        </View>
      ) : page === 'backup' ? (
        __DEV__ ? <BackupScreen database={database} hapticFeedbackEnabled={settings.hapticFeedbackEnabled} onRestored={onBackupRestored} /> : <Text style={styles.description}>Backup and restore are not available yet.</Text>
      ) : page === 'settings' ? (
        <View style={styles.rows}>
          <Text style={styles.sectionTitle}>Navigation</Text>
          {([
            ['Navigation labels', 'showNavigationLabels'],
            ['Hide navigation on scroll', 'hideNavigationOnScroll'],
            ['Idle animation', 'idleAnimationEnabled'],
            ['Haptic feedback', 'hapticFeedbackEnabled'],
            ['Backup notifications', 'backupNotificationsEnabled'],
          ] as const).map(([label, key]) => (
            <View key={key} style={styles.row}>
              <Text style={[styles.label, styles.settingLabel]}>{label}</Text>
              <Toggle label={label} value={settings[key]} disabled={settingsDisabled} onChange={(value) => onSettingChange(key, value)} />
            </View>
          ))}
          {!!settingsError && <Text accessibilityRole="alert" style={styles.error}>{settingsError}</Text>}
        </View>
      ) : (
        <View style={styles.rows}>
          <Text style={styles.sectionTitle}>Expense Manager</Text>
          <Text style={styles.description}>Your personal AI financial companion</Text>
          <InformationRow title="App version" value={appVersion} />
          <InformationRow title="Platform" value={Platform.OS === 'ios' ? 'iOS' : Platform.OS} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140 },
  title: { color: '#22205c', fontSize: 32, fontWeight: '700', marginBottom: 24 },
  header: { marginBottom: 24 },
  back: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  action: { color: '#6654e8', fontSize: 14, fontWeight: '600' },
  headerTitle: { color: '#22205c', fontSize: 32, fontWeight: '700', flex: 1 },
  add: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  rows: { gap: 12 },
  row: { minHeight: 56, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#d9dcef', backgroundColor: '#f8faff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tagInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  symbol: { width: 22, height: 22 },
  label: { color: '#22205c', fontSize: 15, fontWeight: '600' },
  settingLabel: { flex: 1, paddingVertical: 12, paddingRight: 8 },
  chevron: { color: '#6654e8', fontSize: 25 },
  description: { color: '#66667a', fontSize: 14, marginBottom: 16 },
  empty: { color: '#66667a', fontSize: 15 },
  error: { color: '#a01830', fontSize: 15 },
  infoContent: { flex: 1 },
  rowDetail: { color: '#66667a', fontSize: 12, marginTop: 4 },
  sectionTitle: { color: '#22205c', fontSize: 16, fontWeight: '600' },
  value: { color: '#66667a', fontSize: 14 },
});
