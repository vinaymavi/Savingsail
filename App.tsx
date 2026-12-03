import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Asset } from 'expo-asset';
import { SvgUri } from 'react-native-svg';
import { Host, Icon as NativeIcon } from '@expo/ui';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  Expense,
  initializeDatabase,
  openDatabase,
  openDeveloperTestDatabase,
  readExpenses,
} from './src/database';
import ExpenseEntry from './src/ExpenseEntry';
import MoreSheet from './src/MoreSheet';
import InsightsScreen from './src/InsightsScreen';
import { tagAppearance } from './src/expenseIcons';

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

function ExpenseList({ expenses }: { expenses: Expense[] }) {
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const groups = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const items = groups.get(expense.date) ?? [];
    items.push(expense);
    groups.set(expense.date, items);
  }

  return (
    <View style={styles.expenseCard}>
      {[...groups].map(([date, items]) => (
        <View key={date}>
          <View style={styles.dateHeader}>
            <Text style={styles.dateText}>{dateLabel(date)}</Text>
            <Text style={styles.dateText}>{formatTotal(items)}</Text>
          </View>
          {items.map((item) => (
            <View style={styles.row} key={item.id}>
              <View
                style={[styles.expenseIcon, { backgroundColor: tagAppearance(item.tags[0]).background }]}
                accessibilityElementsHidden
                importantForAccessibility="no"
              >
                {Platform.OS === 'ios' ? (
                  <Host style={styles.iconHost}>
                    <NativeIcon
                      name={tagAppearance(item.tags[0]).icon}
                      size={22}
                      color={tagAppearance(item.tags[0]).color}
                      style={{ width: 24, height: 24 }}
                    />
                  </Host>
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
          ))}
        </View>
      ))}
      <Modal
        transparent
        visible={selectedExpense !== null}
        animationType="slide"
        onRequestClose={() => setSelectedExpense(null)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={styles.scrim}
            accessibilityLabel="Close expense tags"
            onPress={() => setSelectedExpense(null)}
          />
          <View style={styles.tagSheet}>
            <View style={styles.handle} />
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
        </View>
      </Modal>
    </View>
  );
}
const monthNames = Array.from({ length: 12 }, (_, i) =>
  new Date(2024, i, 1).toLocaleString('en', { month: 'short' }),
);

export default function App() {
  const plusScale = useRef(new Animated.Value(1)).current;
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
  const [isTestDatabase, setIsTestDatabase] = useState(false);
  const [entry, setEntry] = useState(false);
  const [showInsights, setShowInsights] = useState(false);
  const [revision, setRevision] = useState(0);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [hasAny, setHasAny] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const monthLabel = month.toLocaleString('en', {
    month: 'long',
    year: 'numeric',
  });
  const now = new Date();
  const firstUse =
    !hasAny &&
    month.getFullYear() === now.getFullYear() &&
    month.getMonth() === now.getMonth();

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
        if (active) setDb(database);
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
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {showInsights && db ? (
          <InsightsScreen database={db} revision={revision} />
        ) : (
        <ScrollView
          contentContainerStyle={styles.expenseScroll}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={!loading && !error && !firstUse ? [1] : []}
        >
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
        {!loading && !error && !firstUse ? (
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
        ) : <View />}
        {loading ? (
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
          <View>
            {expenses.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.ring}>◌</Text>
                <Text style={styles.emptyTitle}>
                  No expenses in {monthLabel}.
                </Text>
                <Text style={styles.subtle}>
                  Try another month or add an expense with +.
                </Text>
              </View>
            ) : (
              <ExpenseList expenses={expenses} />
            )}
          </View>
        )}
        </ScrollView>
        )}
        <View style={styles.nav}>
          <View style={styles.navBar} />
          <Pressable
            style={styles.navLeft}
            accessibilityRole="button"
            accessibilityLabel={showInsights ? 'Expenses' : 'Insights'}
            onPress={() =>
              setShowInsights(!showInsights)
            }
          >
            <Icon asset={showInsights ? artwork.receipt : artwork.insights} size={24} />
          </Pressable>
          <Pressable
            style={styles.navPlus}
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            onPressIn={() => {
              setPlusPressed(true);
              animatePlus(0.9);
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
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
            <Animated.View style={{ transform: [{ scale: plusScale }] }}>
              <LinearGradient
                colors={['#6654e8', '#927bff', '#39bfe8']}
                style={styles.plusGradient}
              >
                <Icon asset={artwork.plus} size={40} />
              </LinearGradient>
            </Animated.View>
          </Pressable>
          <Pressable
            style={styles.navRight}
            accessibilityRole="button"
            accessibilityLabel="More"
            onPress={() => setMoreVisible(true)}
          >
            <Icon asset={artwork.more} size={24} />
          </Pressable>
        </View>
        <MoreSheet
          visible={moreVisible}
          database={db}
          isTestDatabase={isTestDatabase}
          onClose={() => setMoreVisible(false)}
          onSelectDatabase={selectDatabase}
          onDataChanged={() => setRevision((value) => value + 1)}
        />
        {entry && db && (
          <ExpenseEntry
            db={db}
            onClose={() => setEntry(false)}
            onSaved={() => {
              setEntry(false);
              setRevision((value) => value + 1);
            }}
          />
        )}
        <Modal
          transparent
          visible={picker}
          animationType="slide"
          onRequestClose={() => setPicker(false)}
        >
          <View style={styles.overlay}>
            <Pressable
              style={styles.scrim}
              accessibilityLabel="Close month picker"
              onPress={() => setPicker(false)}
            />
            <View style={styles.sheet}>
              <View style={styles.handle} />
              <Text style={styles.sheetTitle}>Select month</Text>
              <View style={styles.yearRow}>
                <Pressable
                  accessibilityLabel="Previous year"
                  onPress={() => setYear(year - 1)}
                  style={styles.yearButton}
                >
                  <Text style={styles.yearText}>‹</Text>
                </Pressable>
                <Text style={styles.yearText}>{year}</Text>
                <Pressable
                  accessibilityLabel="Next year"
                  onPress={() => setYear(year + 1)}
                  style={styles.yearButton}
                >
                  <Text style={styles.yearText}>›</Text>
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
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f7fc' },
  container: { flex: 1, paddingHorizontal: 20 },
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
  expenseCard: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderColor: '#e0dfeb',
    borderWidth: 1,
    borderRadius: 16,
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
  tagSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '75%',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  tagSheetHeader: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagSheetSpacer: { width: 48 },
  tagSheetTitle: { color: '#22205c', fontSize: 18, fontWeight: '600' },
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
  overlay: { flex: 1, justifyContent: 'flex-end' },
  scrim: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  sheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 30,
    paddingTop: 12,
    paddingBottom: 30,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: '#e0dfeb',
    borderRadius: 2,
    alignSelf: 'center',
  },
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
    borderRadius: 12,
    backgroundColor: '#f6f7fc',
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
