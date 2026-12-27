import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  ActivityIndicator,
  FlatList,
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Asset } from 'expo-asset';
import Svg, { Path, SvgUri } from 'react-native-svg';
import { Host, Icon as NativeIcon } from '@expo/ui';
import { SymbolView } from 'expo-symbols';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  Expense,
  initializeDatabase,
  openDatabase,
  openDeveloperTestDatabase,
  readExpenses,
  deleteExpense,
} from './src/database';
import ExpenseEntry from './src/ExpenseEntry';
import MoreSheet from './src/MoreSheet';
import MoreScreen from './src/MoreScreen';
import { runDueMockBackup } from './src/backupMock';
import { backupNative } from './src/backupNative';
import InsightsScreen from './src/InsightsScreen';
import BottomSheet from './src/components/BottomSheet';
import SwipeExpense from './src/components/SwipeExpense';
import { tagAppearance } from './src/expenseIcons';
import { processRecurring } from './src/recurring';
import { defaultSettings, readSettings, saveSetting, type AppSettings } from './src/settings';

const artwork = {
  more: require('./assets/figma/more.svg'),
  plus: require('./assets/figma/plus.svg'),
  insights: require('./assets/figma/insights.svg'),
  filter: require('./assets/figma/filter.svg'),
  halo: require('./assets/figma/halo.svg'),
  center: require('./assets/figma/center.svg'),
  lavender: require('./assets/figma/lavender.svg'),
  cyan: require('./assets/figma/cyan.svg'),
  receipt: require('./assets/figma/receipt.svg'),
};

function Icon({ asset, size }: { asset: number; size: number }) {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Asset.fromModule(asset)
      .downloadAsync()
      .then((item) => {
        if (active) setUri(item.localUri ?? item.uri);
      });
    return () => {
      active = false;
    };
  }, [asset]);
  return uri ? (
    <SvgUri uri={uri} width={size} height={size} />
  ) : (
    <View style={{ width: size, height: size }} />
  );
}

function formatTotal(expenses: Expense[]) {
  const total = expenses.reduce((sum, expense) => {
    const [whole, fraction = ''] = expense.amount.split('.');
    if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(fraction))
      throw new Error('Invalid saved amount');
    return sum + BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, '0'));
  }, BigInt(0));
  const whole = (total / BigInt(100)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${whole}.${String(total % BigInt(100)).padStart(2, '0')}`;
}

function dateLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const expenseDate = new Date(year, month - 1, day);
  const today = new Date();
  const todayKey = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const yesterday = new Date(todayKey);
  yesterday.setDate(yesterday.getDate() - 1);
  if (expenseDate.getTime() === todayKey.getTime()) return 'Today';
  if (expenseDate.getTime() === yesterday.getTime()) return 'Yesterday';
  return expenseDate.toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' });
}

type ExpenseListItem =
  | { type: 'header'; key: string }
  | { type: 'summary'; key: string }
  | { type: 'date'; key: string; date: string; total: string; first: boolean }
  | { type: 'expense'; key: string; expense: Expense; last: boolean }
  | { type: 'state'; key: string };

const stickySummaryIndices = [1];
const noStickyIndices: number[] = [];

function expenseListKey(item: ExpenseListItem) {
  return item.key;
}

const monthNames = Array.from({ length: 12 }, (_, i) =>
  new Date(2024, i, 1).toLocaleString('en', { month: 'short' }),
);

export default function App() {
  const plusScale = useRef(new Animated.Value(1)).current;
  const idleScale = useRef(new Animated.Value(1)).current;
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [scrolling, setScrolling] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const scrollStart = useRef<number | null>(null);
  const [settingsDb, setSettingsDb] = useState<SQLiteDatabase | null>(null);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [settingsReady, setSettingsReady] = useState(false);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [plusPressed, setPlusPressed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!settings.idleAnimationEnabled || reduceMotion || !appActive || scrolling) {
      idleScale.stopAnimation();
      idleScale.setValue(1);
      return;
    }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(idleScale, { toValue: 1.035, duration: 1800, useNativeDriver: true }),
      Animated.timing(idleScale, { toValue: 1, duration: 1800, useNativeDriver: true }),
    ]));
    animation.start();
    return () => { animation.stop(); idleScale.setValue(1); };
  }, [appActive, idleScale, reduceMotion, scrolling, settings.idleAnimationEnabled]);

  const navigationScrollProps = useMemo(() => ({
    onScrollBeginDrag: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollStart.current = event.nativeEvent.contentOffset.y;
      setScrolling(true);
    },
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (scrollStart.current === null || !settings.hideNavigationOnScroll) return;
      const offset = event.nativeEvent.contentOffset.y;
      const delta = offset - scrollStart.current;
      if (offset <= 0 || delta < -14) {
        setNavHidden(false);
        scrollStart.current = offset;
      } else if (delta > 14) {
        setNavHidden(true);
        scrollStart.current = offset;
      }
    },
    onScrollEndDrag: () => { scrollStart.current = null; setScrolling(false); },
    scrollEventThrottle: 16,
  }), [settings.hideNavigationOnScroll]);

  async function updateSetting(key: keyof AppSettings, value: boolean) {
    if (!settingsDb || settingsBusy) return;
    setSettingsBusy(true);
    setSettingsError('');
    try {
      if (key === 'backupNotificationsEnabled' && value && !await backupNative.requestBackupNotifications()) {
        setSettingsError('Enable notifications for Savingsail in iPhone Settings to use backup notifications.');
        return;
      }
      await saveSetting(settingsDb, key, value);
      setSettings((current) => ({ ...current, [key]: value }));
      if (key === 'hideNavigationOnScroll' && !value) setNavHidden(false);
    } catch {
      setSettingsError('Could not save setting. Please try again.');
    } finally {
      setSettingsBusy(false);
    }
  }

  const animatePlus = (toValue: number) => {
    if (reduceMotion) {
      plusScale.setValue(1);
      return;
    }
    Animated.spring(plusScale, {
      toValue,
      useNativeDriver: true,
      speed: 35,
      bounciness: 4,
    }).start();
  };
  const [db, setDb] = useState<SQLiteDatabase | null>(null);
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [year, setYear] = useState(month.getFullYear());
  const [picker, setPicker] = useState(false);
  const [moreVisible, setMoreVisible] = useState(false);
  const [moreSheetPage, setMoreSheetPage] = useState<'more' | 'create'>('more');
  const [editingTag, setEditingTag] = useState<import('./src/database').Tag | null>(null);
  const [showMore, setShowMore] = useState(false);
  const [isTestDatabase, setIsTestDatabase] = useState(false);
  const [entry, setEntry] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [openExpenseId, setOpenExpenseId] = useState<number | null>(null);
  const [hintExpenseId, setHintExpenseId] = useState<number | null>(null);
  const hasShownSwipeHint = useRef(false);
  const swipeHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [showInsights, setShowInsights] = useState(false);
  const [hasVisitedInsights, setHasVisitedInsights] = useState(false);
  const [revision, setRevision] = useState(0);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [hasAny, setHasAny] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recurringError, setRecurringError] = useState('');
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = month.toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  });
  const listItems = useMemo<ExpenseListItem[]>(() => {
    const items: ExpenseListItem[] = [
      { type: 'header', key: 'header' },
      { type: 'summary', key: 'summary' },
    ];
    const groups = new Map<string, Expense[]>();
    for (const expense of expenses) {
      const group = groups.get(expense.date) ?? [];
      group.push(expense);
      groups.set(expense.date, group);
    }
    let groupIndex = 0;
    for (const [date, group] of groups) {
      items.push({ type: 'date', key: `date-${date}`, date, total: formatTotal(group), first: groupIndex === 0 });
      for (const expense of group) {
        items.push({ type: 'expense', key: `expense-${expense.id}`, expense, last: expense === expenses[expenses.length - 1] });
      }
      groupIndex += 1;
    }
    if (expenses.length === 0) items.push({ type: 'state', key: 'state' });
    return items;
  }, [expenses]);
  const now = new Date();
  const firstUse =
    !hasAny &&
    month.getFullYear() === now.getFullYear() &&
    month.getMonth() === now.getMonth();

  useEffect(() => {
    if (hasShownSwipeHint.current || loading || error || showInsights || entry || editingExpense || deletingExpense || expenses.length === 0) return;
    hasShownSwipeHint.current = true;
    const id = expenses[0].id;
    setHintExpenseId(id);
    setOpenExpenseId(id);
    swipeHintTimer.current = setTimeout(() => {
      setOpenExpenseId((current) => current === id ? null : current);
      setHintExpenseId(null);
      swipeHintTimer.current = null;
    }, 1000);
  }, [loading, error, showInsights, entry, editingExpense, deletingExpense, expenses]);

  useEffect(() => () => {
    if (swipeHintTimer.current) clearTimeout(swipeHintTimer.current);
  }, []);

  useEffect(() => {
    if (!db) return;
    const database = db;
    let active = true;
    let running = false;
    let queued = false;

    async function processDue() {
      if (running) {
        queued = true;
        return;
      }
      running = true;
      do {
        queued = false;
        try {
          const created = await processRecurring(database);
          if (active) {
            setRecurringError('');
            if (created) setRevision((value) => value + 1);
          }
        } catch {
          if (active) setRecurringError('Could not create due recurring expenses. Reopen the app to retry.');
        }
      } while (queued && active);
      running = false;
    }

    void processDue();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void processDue();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [db]);

  useEffect(() => {
    setNavHidden(false);
    scrollStart.current = null;
    setScrolling(false);
  }, [showInsights, showMore]);

  useEffect(() => {
    if (!__DEV__ || !settingsDb || isTestDatabase) return;
    const check = () => { void runDueMockBackup(settingsDb).catch(() => {}); };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, [settingsDb, isTestDatabase]);

  async function selectDatabase(useTestDatabase: boolean) {
    const nextDatabase = useTestDatabase
      ? await openDeveloperTestDatabase()
      : await openDatabase();
    if (!useTestDatabase) await initializeDatabase(nextDatabase);
    setExpenses([]);
    setHasAny(false);
    setLoading(true);
    setDb(nextDatabase);
    setIsTestDatabase(useTestDatabase);
    setRevision((value) => value + 1);
  }

  useEffect(() => {
    let active = true;
    openDatabase()
      .then(async (database) => {
        await initializeDatabase(database);
        if (active) {
          setDb(database);
          setSettingsDb(database);
        }
        try {
          const savedSettings = await readSettings(database);
          if (active) { setSettings(savedSettings); setSettingsReady(true); }
        } catch {
          if (active) setSettingsError('Could not load settings. Restart the app to try again.');
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not open expenses.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!db) return;
    let active = true;
    setLoading(true);
    setError('');
    readExpenses(db, monthKey)
      .then((result) => {
        if (active) {
          setExpenses(result.expenses);
          setHasAny(result.hasAny);
        }
      })
      .catch(() => {
        if (active) setError('Could not load expenses.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [db, monthKey, revision]);
  const renderExpenseListItem = useCallback(
    ({ item: listItem }: { item: ExpenseListItem }) => {
        if (listItem.type === 'header') {
          return (
            <View>
              <View style={styles.header}>
                <Text accessibilityRole="header" style={styles.title}>
                  Expenses
                </Text>
                <View accessible accessibilityLabel="Filters">
                  <Icon asset={artwork.filter} size={24} />
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Select month, ${monthLabel}`}
                style={styles.selector}
                onPress={() => {
                  setYear(month.getFullYear());
                  setPicker(true);
                }}
              >
                <Text style={styles.selectorText}>{monthLabel} ▾</Text>
              </Pressable>
            </View>
          );
        }
        if (listItem.type === 'summary') {
          return !loading && !error && !firstUse ? (
            <View style={styles.stickySummary}>
              <View style={styles.summary}>
                <View>
                  <Text style={styles.caption}>Total spent</Text>
                  <Text style={styles.total}>{formatTotal(expenses)}</Text>
                </View>
                <View>
                  <Text style={styles.count}>{expenses.length}</Text>
                  <Text style={styles.subtle}>Expenses</Text>
                </View>
              </View>
            </View>
          ) : <View />;
        }
        if (listItem.type === 'state') {
          return loading ? (
            <ActivityIndicator style={styles.loading} />
          ) : error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : firstUse ? (
            <View style={styles.firstEmpty}>
              <View style={styles.illustration}>
                <View style={styles.halo}>
                  <Icon asset={artwork.halo} size={194} />
                </View>
                <View style={styles.center}>
                  <Icon asset={artwork.center} size={144} />
                </View>
                <View style={styles.lavender}>
                  <Icon asset={artwork.lavender} size={12} />
                </View>
                <View style={styles.cyan}>
                  <Icon asset={artwork.cyan} size={10} />
                </View>
                <View style={styles.receipt}>
                  <Icon asset={artwork.receipt} size={60} />
                </View>
              </View>
              <Text style={styles.prompt}>Tap + to add your first expense.</Text>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.ring}>◌</Text>
              <Text style={styles.emptyTitle}>No expenses in {monthLabel}.</Text>
              <Text style={styles.subtle}>Try another month or add an expense with +.</Text>
            </View>
          );
        }
        if (listItem.type === 'date') {
          return (
            <View style={[styles.cardPart, listItem.first && styles.cardTop]}>
              <View style={styles.dateHeader}>
                <Text style={styles.dateText}>{dateLabel(listItem.date)}</Text>
                <Text style={styles.dateText}>{listItem.total}</Text>
              </View>
            </View>
          );
        }
        const item = listItem.expense;
        return (
          <View style={[styles.cardPart, listItem.last && styles.cardBottom]}>
            <SwipeExpense open={openExpenseId === item.id} hint={hintExpenseId === item.id} onOpenChange={(open) => {
              if (swipeHintTimer.current) clearTimeout(swipeHintTimer.current);
              swipeHintTimer.current = null;
              setHintExpenseId(null);
              setOpenExpenseId((current) => open ? item.id : current === item.id ? null : current);
            }} onEdit={() => setEditingExpense(item)} onDelete={() => { if (swipeHintTimer.current) clearTimeout(swipeHintTimer.current); swipeHintTimer.current = null; setHintExpenseId(null); setDeleteError(''); setDeletingExpense(item); }}>
            <View style={styles.row}>
              <View
                style={[styles.expenseIcon, { backgroundColor: tagAppearance(item.tags[0]).background }]}
                accessibilityElementsHidden
                importantForAccessibility="no"
              >
                {Platform.OS === 'ios' ? (
                  <SymbolView
                    name={tagAppearance(item.tags[0]).icon}
                    size={22}
                    tintColor={tagAppearance(item.tags[0]).color}
                    style={styles.iconHost}
                  />
                ) : (
                  <Icon asset={artwork.receipt} size={22} />
                )}
              </View>
              <View style={styles.rowContent}>
                <Text style={styles.rowText}>{item.description || 'Expense'}</Text>
                {item.tags.length > 0 && (
                  <View style={styles.tagRow}>
                    {item.tags.slice(0, 2).map((tag) => (
                      <View style={[styles.tagChip, { backgroundColor: tagAppearance(tag).background }]} key={tag.id}>
                        <Text style={[styles.tagText, { color: tagAppearance(tag).color }]}>{tag.name}</Text>
                      </View>
                    ))}
                    {item.tags.length > 2 && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Show all ${item.tags.length} tags for ${item.description || 'expense'}`}
                        style={styles.overflowChip}
                        onPress={() => setSelectedExpense(item)}
                      >
                        <Text style={styles.overflowText}>+{item.tags.length - 2}</Text>
                      </Pressable>
                    )}
                  </View>
                )}
              </View>
              <Text style={styles.rowAmount}>{formatTotal([item])}</Text>
            </View>
            </SwipeExpense>
          </View>
        );
    },
    [expenses, firstUse, loading, error, month, monthLabel, openExpenseId, hintExpenseId],
  );

  if (!settingsReady) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.settingsLoading}>
          {settingsError || error ? (
            <Text accessibilityRole="alert" style={styles.error}>{settingsError || error}</Text>
          ) : (
            <ActivityIndicator accessibilityLabel="Loading app settings" />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View
          collapsable={false}
          style={[styles.screenArea, (showInsights || showMore) && styles.inactiveScreen]}
          pointerEvents={showInsights || showMore ? 'none' : 'auto'}
          accessibilityElementsHidden={showInsights || showMore}
          importantForAccessibility={showInsights || showMore ? 'no-hide-descendants' : 'auto'}
        >
          <FlatList
            data={
              loading || error || firstUse
                ? listItems.slice(0, 2).concat({ type: 'state', key: 'state' })
                : listItems
            }
            keyExtractor={expenseListKey}
            contentContainerStyle={styles.expenseScroll}
            removeClippedSubviews={false}
            showsVerticalScrollIndicator={false}
            stickyHeaderIndices={!loading && !error && !firstUse ? stickySummaryIndices : noStickyIndices}
            {...navigationScrollProps}
            renderItem={renderExpenseListItem}
          />
        <BottomSheet
          visible={selectedExpense !== null}
          onClose={() => setSelectedExpense(null)}
          closeLabel="Close expense tags"
        >
            <View style={styles.tagSheet}>
              <View style={styles.tagSheetHeader}>
                <View style={styles.tagSheetSpacer} />
                <Text accessibilityRole="header" style={styles.tagSheetTitle}>Expense tags</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Done"
                  onPress={() => setSelectedExpense(null)}
                  style={styles.tagSheetDone}
                >
                  <Text style={styles.tagSheetDoneText}>Done</Text>
                </Pressable>
              </View>
              {selectedExpense?.description ? (
                <Text style={styles.tagSheetDescription}>{selectedExpense.description}</Text>
              ) : null}
              <ScrollView contentContainerStyle={styles.tagSheetList}>
                {selectedExpense?.tags.map((tag) => {
                  const appearance = tagAppearance(tag);
                  return (
                    <View style={styles.tagSheetRow} key={tag.id}>
                      <View style={[styles.tagSheetIcon, { backgroundColor: appearance.background }]}>
                        {Platform.OS === 'ios' ? (
                          <Host style={styles.smallIconHost}>
                            <NativeIcon
                              name={appearance.icon}
                              size={18}
                              color={appearance.color}
                              style={{ width: 20, height: 20 }}
                            />
                          </Host>
                        ) : (
                          <Icon asset={artwork.receipt} size={18} />
                        )}
                      </View>
                      <Text style={styles.tagSheetLabel}>{tag.name}</Text>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
        </BottomSheet>
        </View>
        {hasVisitedInsights && db && (
          <View
            collapsable={false}
            style={[styles.screenArea, (!showInsights || showMore) && styles.inactiveScreen]}
            pointerEvents={showInsights && !showMore ? 'auto' : 'none'}
            accessibilityElementsHidden={!showInsights || showMore}
            importantForAccessibility={showInsights && !showMore ? 'auto' : 'no-hide-descendants'}
          >
            <InsightsScreen database={db} revision={revision} navigationScrollProps={navigationScrollProps} />
          </View>
        )}
        {!!recurringError && <Text accessibilityRole="alert" style={{ color: '#a01830', padding: 12 }}>{recurringError}</Text>}
        {showMore && (
          <MoreScreen
            database={db}
            revision={revision}
            onRecurringChanged={() => setRevision((value) => value + 1)}
            onBackupRestored={async () => {
              if (!settingsDb) return;
              setSettings(await readSettings(settingsDb));
              setRevision((value) => value + 1);
            }}
            settings={settings}
            settingsDisabled={!settingsReady || settingsBusy}
            settingsError={settingsError}
            onSettingChange={updateSetting}
            navigationScrollProps={navigationScrollProps}
            onDeveloperOptions={() => {
              setEditingTag(null);
              setMoreSheetPage('more');
              setMoreVisible(true);
            }}
            onCreateTag={() => {
              setEditingTag(null);
              setMoreSheetPage('create');
              setMoreVisible(true);
            }}
            onEditTag={(tag) => {
              setEditingTag(tag);
              setMoreSheetPage('create');
              setMoreVisible(true);
            }}
          />
        )}
        <View style={[styles.nav, navHidden && styles.navHidden]} pointerEvents={navHidden ? 'none' : 'auto'} accessibilityElementsHidden={navHidden} importantForAccessibility={navHidden ? 'no-hide-descendants' : 'auto'}>
          <View style={styles.navBar} />
          <Pressable
            style={({ pressed }) => [styles.navLeft, pressed && styles.navPressed]}
            accessibilityRole="button"
            accessibilityLabel={showInsights || showMore ? 'Expenses' : 'Insights'}
            accessibilityState={{ disabled: !db }}
            disabled={!db}
            onPressIn={() => {
              if (settings.hapticFeedbackEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }}
            onPress={() => {
              if (showInsights || showMore) {
                setShowMore(false);
                setShowInsights(false);
              } else {
                setHasVisitedInsights(true);
                setShowInsights(true);
              }
            }}
          >
            <Icon asset={showInsights || showMore ? artwork.receipt : artwork.insights} size={settings.showNavigationLabels ? 20 : 24} />
            {settings.showNavigationLabels && <Text style={styles.navLabel}>{showInsights || showMore ? 'Expenses' : 'Insights'}</Text>}
          </Pressable>
          <Pressable
            style={styles.navPlus}
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            onPressIn={() => {
              setPlusPressed(true);
              animatePlus(0.9);
              if (settings.hapticFeedbackEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
                () => {},
              );
            }}
            onPressOut={() => {
              setPlusPressed(false);
              animatePlus(1);
            }}
            onPress={() => {
              if (db) setEntry(true);
            }}
          >
            <View
              pointerEvents="none"
              style={[styles.plusHalo, { opacity: plusPressed ? 0.21 : 0 }]}
            />
            <Animated.View style={{ transform: [{ scale: plusScale }, { scale: idleScale }] }}>
              <LinearGradient
                colors={['#6654e8', '#927bff', '#39bfe8']}
                style={styles.plusGradient}
              >
                <Icon asset={artwork.plus} size={settings.showNavigationLabels ? 32 : 40} />
                {settings.showNavigationLabels && <Text style={styles.plusLabel}>Add</Text>}
              </LinearGradient>
            </Animated.View>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.navRight, pressed && styles.navPressed]}
            accessibilityRole="button"
            accessibilityLabel="More"
            onPressIn={() => {
              if (settings.hapticFeedbackEnabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }}
            onPress={() => setShowMore(true)}
          >
            <Icon asset={artwork.more} size={settings.showNavigationLabels ? 20 : 24} />
            {settings.showNavigationLabels && <Text style={styles.navLabel}>More</Text>}
          </Pressable>
        </View>
        <MoreSheet
          visible={moreVisible}
          initialPage={moreSheetPage}
          editingTag={editingTag}
          database={db}
          isTestDatabase={isTestDatabase}
          onClose={() => setMoreVisible(false)}
          onSelectDatabase={selectDatabase}
          onDataChanged={() => setRevision((value) => value + 1)}
        />
        {(entry || editingExpense) && db && (
          <ExpenseEntry
            db={db}
            savedExpense={editingExpense ?? undefined}
            onClose={() => { setEntry(false); setEditingExpense(null); }}
            onSaved={() => {
              setEntry(false);
              setEditingExpense(null);
              setRevision((value) => value + 1);
            }}
          />
        )}
        <BottomSheet visible={deletingExpense !== null} onClose={() => { if (!deleteBusy) { setDeletingExpense(null); setOpenExpenseId(null); } }} closeLabel="Cancel delete">
          <View style={{ padding: 20 }}>
            <View style={styles.deleteSheetHeader}>
              <Pressable accessibilityRole="button" disabled={deleteBusy} onPress={() => { setDeletingExpense(null); setOpenExpenseId(null); }} style={styles.deleteSheetAction}>
                <Text style={styles.deleteSheetCancel}>Cancel</Text>
              </Pressable>
              <Text accessibilityRole="header" style={[styles.tagSheetTitle, styles.deleteSheetTitle]}>Delete expense?</Text>
              <View style={styles.deleteSheetAction} />
            </View>
            <Text style={[styles.subtle, { marginVertical: 20 }]}>This expense will be removed from your expenses and spending totals.</Text>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: deleteBusy }} disabled={deleteBusy} onPress={async () => {
              if (!db || !deletingExpense) return;
              setDeleteBusy(true);
              setDeleteError('');
              try {
                await deleteExpense(db, deletingExpense.id);
                setDeletingExpense(null);
                setOpenExpenseId(null);
                setRevision((value) => value + 1);
              } catch {
                setDeleteError('Could not delete expense. Please try again.');
              } finally {
                setDeleteBusy(false);
              }
            }} style={{ backgroundColor: '#ac2046', borderRadius: 10, padding: 16, alignItems: 'center' }}>
              <Text style={{ color: 'white', fontWeight: '600' }}>{deleteBusy ? 'Deleting…' : 'Delete expense'}</Text>
            </Pressable>
            {deleteError ? <Text accessibilityRole="alert" style={styles.error}>{deleteError}</Text> : null}
          </View>
        </BottomSheet>
        <BottomSheet
          visible={picker}
          onClose={() => setPicker(false)}
          closeLabel="Close month picker"
        >
            <View style={styles.sheet}>
              <Text style={styles.sheetTitle}>Select month</Text>
              <View style={styles.yearRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Previous year"
                  onPress={() => setYear(year - 1)}
                  style={styles.yearButton}
                >
                  <Svg width={24} height={24} viewBox="0 0 24 24">
                    <Path d="M15 5L8 12L15 19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
                <Text style={styles.yearText}>{year}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Next year"
                  onPress={() => setYear(year + 1)}
                  style={styles.yearButton}
                >
                  <Svg width={24} height={24} viewBox="0 0 24 24">
                    <Path d="M9 5L16 12L9 19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
              </View>
              <View style={styles.grid}>
                {monthNames.map((name, index) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      selected:
                        year === month.getFullYear() &&
                        index === month.getMonth(),
                    }}
                    key={name}
                    style={[
                      styles.cell,
                      year === month.getFullYear() &&
                        index === month.getMonth() &&
                        styles.selected,
                    ]}
                    onPress={() => {
                      setMonth(new Date(year, index, 1));
                      setPicker(false);
                    }}
                  >
                    <Text style={styles.cellText}>{name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
        </BottomSheet>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f7fc' },
  settingsLoading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  container: { flex: 1 },
  screenArea: { ...StyleSheet.absoluteFill, paddingHorizontal: 20 },
  inactiveScreen: { opacity: 0 },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 32, fontWeight: '700', color: '#22205c' },
  selector: {
    alignSelf: 'flex-start',
    marginTop: 16,
    backgroundColor: '#eaeaff',
    borderColor: '#a5a2d8',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  selectorText: { fontSize: 13, fontWeight: '600', color: '#39347d' },
  loading: { marginTop: 60 },
  error: { marginTop: 32, color: '#a01830' },
  firstEmpty: { alignItems: 'center', marginTop: 42 },
  illustration: { width: 350, height: 212, position: 'relative' },
  halo: { position: 'absolute', left: 78, top: 12 },
  center: { position: 'absolute', left: 103, top: 36 },
  lavender: { position: 'absolute', left: 263, top: 49 },
  cyan: { position: 'absolute', left: 78, top: 158 },
  receipt: {
    position: 'absolute',
    left: 126,
    top: 58,
    width: 98,
    height: 102,
    borderRadius: 24,
    borderColor: '#e0dfeb',
    borderWidth: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prompt: {
    fontSize: 20,
    fontWeight: '600',
    color: '#22205c',
    textAlign: 'center',
    marginTop: 12,
  },
  summary: {
    marginTop: 16,
    minHeight: 76,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stickySummary: { backgroundColor: '#f6f7fc' },
  caption: { fontSize: 13, fontWeight: '600', color: '#4d3aaa' },
  total: { fontSize: 37, fontWeight: '600', color: '#22205c' },
  count: {
    fontSize: 19,
    fontWeight: '600',
    color: '#22205c',
    textAlign: 'right',
  },
  subtle: { fontSize: 14, color: '#66667a', textAlign: 'center' },
  emptyCard: {
    backgroundColor: 'white',
    borderColor: '#e0dfeb',
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  ring: { fontSize: 32, color: '#6654e8' },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#22205c',
    textAlign: 'center',
  },
  row: {
    paddingVertical: 8,
    minHeight: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  expenseScroll: { paddingBottom: 120 },
  cardPart: {
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderColor: '#e0dfeb',
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  cardTop: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardBottom: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  dateHeader: {
    minHeight: 32,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateText: { color: '#66667a', fontSize: 13 },
  rowContent: { flex: 1, gap: 4 },
  expenseIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconHost: { width: 24, height: 24 },
  rowText: { color: '#22205c', fontSize: 15, fontWeight: '500' },
  rowAmount: { color: '#22205c', fontSize: 15, fontWeight: '600' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  tagChip: {
    backgroundColor: '#e9e7ff',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagText: { color: '#6654e8', fontSize: 11, fontWeight: '500' },
  overflowChip: {
    minWidth: 28,
    minHeight: 28,
    borderRadius: 14,
    paddingHorizontal: 5,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overflowText: { color: '#4d3aaa', fontSize: 11, fontWeight: '600' },
  tagSheet: { maxHeight: '90%' },
  tagSheetHeader: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagSheetSpacer: { width: 48 },
  tagSheetTitle: { color: '#22205c', fontSize: 18, fontWeight: '600' },
  deleteSheetHeader: { flexDirection: 'row', alignItems: 'center' },
  deleteSheetAction: { width: 60 },
  deleteSheetCancel: { color: '#6654e8', fontWeight: '600' },
  deleteSheetTitle: { flex: 1, textAlign: 'center' },
  tagSheetDone: { width: 48, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  tagSheetDoneText: { color: '#6654e8', fontSize: 14, fontWeight: '600' },
  tagSheetDescription: { color: '#66667a', textAlign: 'center', fontSize: 13, marginBottom: 12 },
  tagSheetList: { gap: 8 },
  tagSheetRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f6f7fc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tagSheetIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  smallIconHost: { width: 20, height: 20 },
  tagSheetLabel: { color: '#22205c', fontSize: 15, fontWeight: '500' },
  nav: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    width: 280,
    height: 82,
  },
  navHidden: { opacity: 0 },
  navLabel: { color: '#22205c', fontSize: 9, fontWeight: '600' },
  plusLabel: { color: '#fff', fontSize: 10, fontWeight: '600' },
  navBar: {
    position: 'absolute',
    top: 20,
    width: 280,
    height: 62,
    borderRadius: 29,
    borderWidth: 1,
    borderColor: 'rgba(146,123,255,0.6)',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  navLeft: {
    position: 'absolute',
    left: 26,
    top: 28,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navPressed: {
    backgroundColor: '#d0cafa',
  },
  navRight: {
    position: 'absolute',
    left: 210,
    top: 28,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusHalo: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#927bff',
  },
  plusGradient: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navPlus: {
    position: 'absolute',
    left: 106,
    top: 0,
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: { paddingHorizontal: 10 },
  sheetTitle: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#22205c',
    marginTop: 12,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
  },
  yearButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearText: { fontSize: 20, fontWeight: '600', color: '#22205c' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  cell: {
    width: '31.5%',
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0dfeb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: '#e9e7ff', borderColor: '#6654e8' },
  cellText: { fontSize: 14, fontWeight: '600', color: '#22205c' },
});
