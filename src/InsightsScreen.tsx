import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { readExpenses, type Expense } from './database';
import { amountInMinorUnits, summarizeExpenses, type TagTotal } from './insights';
import { tagAppearance } from './expenseIcons';

const periods = [1, 2, 3, 6, 12];

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function formatAmount(amount: bigint) {
  return `${(amount / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${String(amount % 100n).padStart(2, '0')}`;
}

function SpendingTagRow({ tag, total }: { tag: TagTotal; total: bigint }) {
  const appearance = tagAppearance(tag.id === null ? undefined : { id: tag.id, name: tag.name });
  const width = total === 0n ? 0 : Number(tag.amount * 100n / total);

  return (
    <View style={styles.tagItem}>
      <View style={styles.tag}>
        <Text style={styles.name}>{tag.name}</Text>
        <Text style={styles.name}>{formatAmount(tag.amount)}</Text>
      </View>
      <View style={styles.tagTrack}>
        <View style={[styles.tagBar, { width: `${width}%`, backgroundColor: appearance.color }]} />
      </View>
    </View>
  );
}

export default function InsightsScreen({ database, revision }: {
  database: SQLiteDatabase;
  revision: number;
}) {
  const [months, setMonths] = useState(1);
  const [picker, setPicker] = useState(false);
  const [pendingMonths, setPendingMonths] = useState(1);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [previousExpenses, setPreviousExpenses] = useState<Expense[]>([]);
  const [monthlyExpenses, setMonthlyExpenses] = useState<Expense[][]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const now = new Date();
    const reads = Array.from({ length: months * 2 }, (_, index) =>
      readExpenses(database, monthKey(new Date(now.getFullYear(), now.getMonth() - index, 1))),
    );
    Promise.all(reads)
      .then((results) => {
        if (active) {
          const current = results.slice(0, months).map((result) => result.expenses);
          setMonthlyExpenses(current);
          setExpenses(current.flat());
          setPreviousExpenses(results.slice(months).flatMap((result) => result.expenses));
        }
      })
      .catch(() => {
        if (active) setError('Could not load insights.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [database, months, revision]);

  const summary = summarizeExpenses(expenses);
  const previousTotal = summarizeExpenses(previousExpenses).total;
  const difference = summary.total - previousTotal;
  const visibleTags = summary.tags.slice(0, 5);
  const now = new Date();
  const periodLabel = months === 1
    ? now.toLocaleDateString('en', { month: 'long', year: 'numeric' })
    : `Last ${months} months`;
  const comparison = difference === 0n
    ? 'Same as previous period'
    : `${formatAmount(difference < 0n ? -difference : difference)} ${difference < 0n ? 'less' : 'more'} than previous ${months === 1 ? 'month' : 'period'}`;
  const chartValues = months === 1
    ? Array.from({ length: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() }, (_, index) =>
      expenses.filter((expense) => Number(expense.date.slice(8, 10)) === index + 1)
        .reduce((sum, expense) => sum + amountInMinorUnits(expense.amount), 0n))
    : [...monthlyExpenses].reverse().map((items) => summarizeExpenses(items).total);
  const chartMax = chartValues.reduce((max, value) => value > max ? value : max, 0n);

  return (
    <View style={styles.screen}>
      {loading ? <ActivityIndicator /> : error ? <Text accessibilityRole="alert">{error}</Text> : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text accessibilityRole="header" style={styles.title}>Insights</Text>
          <Pressable accessibilityRole="button" style={styles.period} onPress={() => { setPendingMonths(months); setPicker(true); }}>
            <Text style={styles.link}>{periodLabel} ▾</Text>
          </Pressable>
          {expenses.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.heading}>No expenses for this period</Text>
              <Text style={styles.label}>Add an expense to see your spending insights.</Text>
            </View>
          ) : (
            <>
              <View style={styles.insightBanner}>
                <Text style={styles.sparkle}>✦</Text>
                <Text style={styles.insightText}>{comparison}</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.label}>Total spent</Text>
                <Text style={styles.total}>{formatAmount(summary.total)}</Text>
                <Text style={styles.label}>{comparison}</Text>
                <View style={styles.chart} accessible accessibilityLabel={`Spending trend for ${periodLabel}`}>
                  {chartValues.map((value, index) => {
                    const height = chartMax === 0n ? 0 : Number(value * 100n / chartMax);
                    return <View key={index} style={styles.chartColumn}><View style={[styles.chartBar, { height: `${height}%` }]} /></View>;
                  })}
                </View>
                <View style={styles.chartLabels}>
                  <Text style={styles.label}>{months === 1 ? `1 ${now.toLocaleDateString('en', { month: 'short' })}` : `${months} months ago`}</Text>
                  <Text style={styles.label}>{months === 1 ? `${chartValues.length} ${now.toLocaleDateString('en', { month: 'short' })}` : 'This month'}</Text>
                </View>
              </View>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.heading}>Spending by tag</Text>
                  {summary.tags.length > 5 && <Pressable onPress={() => setShowAll(true)}><Text style={styles.link}>See all</Text></Pressable>}
                </View>
                {visibleTags.map((tag) => (
                  <SpendingTagRow key={tag.id ?? '__untagged__'} tag={tag} total={summary.total} />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
      <Modal transparent visible={picker} animationType="slide" onRequestClose={() => setPicker(false)}>
        <View style={styles.overlay}><View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Pressable onPress={() => setPicker(false)}><Text style={styles.link}>Cancel</Text></Pressable>
            <Text style={styles.heading}>Select months</Text>
            <View style={styles.headerSpacer} />
          </View>
          {periods.map((period) => (
            <Pressable
              key={period}
              accessibilityRole="button"
              accessibilityState={{ selected: period === pendingMonths }}
              style={[styles.option, period === pendingMonths && styles.selectedOption]}
              onPress={() => setPendingMonths(period)}
            >
              <Text style={[styles.name, period === pendingMonths && styles.selectedOptionText]}>
                {period} {period === 1 ? 'month' : 'months'}
              </Text>
            </Pressable>
          ))}
          <Pressable style={styles.apply} onPress={() => { setMonths(pendingMonths); setPicker(false); }}><Text style={styles.applyText}>Apply</Text></Pressable>
        </View></View>
      </Modal>
      <Modal transparent visible={showAll} animationType="slide" onRequestClose={() => setShowAll(false)}>
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Close spending by tag"
            onPress={() => setShowAll(false)}
          />
          <View style={styles.spendingSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text accessibilityRole="header" style={styles.heading}>Spending by tag</Text>
              <Pressable accessibilityRole="button" onPress={() => setShowAll(false)}>
                <Text style={styles.link}>Done</Text>
              </Pressable>
            </View>
            <Text style={styles.label}>{periodLabel}</Text>
            <ScrollView
              style={styles.tagSheetScroll}
              contentContainerStyle={styles.tagSheetCard}
              showsVerticalScrollIndicator={false}
            >
              {summary.tags.map((tag) => (
                <SpendingTagRow key={tag.id ?? '__untagged__'} tag={tag} total={summary.total} />
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f6f7fc' },
  title: { color: '#22205c', fontSize: 32, fontWeight: '700' },
  link: { color: '#6654e8', fontSize: 15, fontWeight: '600' },
  period: { alignSelf: 'flex-start', marginVertical: 16, padding: 12, borderRadius: 12, backgroundColor: '#e9e7ff' },
  content: { paddingBottom: 130, gap: 0 },
  label: { color: '#66667a', fontSize: 14 },
  total: { color: '#22205c', fontSize: 30, fontWeight: '700', marginVertical: 10 },
  card: { marginTop: 16, padding: 16, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#e0dfeb' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chart: { height: 100, flexDirection: 'row', alignItems: 'flex-end', gap: 3, marginTop: 18 },
  chartColumn: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 4, backgroundColor: '#927bff' },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  insightBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#e9e7ff', borderRadius: 14, minHeight: 64, padding: 14 },
  sparkle: { color: '#6654e8', fontSize: 22 },
  insightText: { color: '#22205c', fontSize: 13, flex: 1 },
  tagItem: { paddingTop: 10 },
  tagTrack: { height: 6, backgroundColor: '#f1f0f7', borderRadius: 3 },
  tagBar: { height: 6, borderRadius: 3 },
  heading: { color: '#22205c', fontSize: 18, fontWeight: '600' },
  tag: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 5 },
  name: { color: '#22205c', fontSize: 15, flexShrink: 1 },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: '#fff', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerSpacer: { width: 48 },
  option: { padding: 14, backgroundColor: '#edf0f8', borderRadius: 10, marginBottom: 8 },
  selectedOption: { backgroundColor: '#dcd9f7' },
  selectedOptionText: { color: '#4d3aaa', fontWeight: '600' },
  apply: { backgroundColor: '#6654e8', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  applyText: { color: '#fff', fontWeight: '600' },
  tagSheetScroll: { maxHeight: 420, marginTop: 16 },
  spendingSheet: {
    backgroundColor: '#f6f7fc',
    maxHeight: '85%',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e0dfeb',
    marginBottom: 16,
  },
  tagSheetCard: {
    backgroundColor: '#fff',
    borderColor: '#e0dfeb',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 12,
  },
});
