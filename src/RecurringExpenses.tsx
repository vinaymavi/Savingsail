import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewProps } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import Svg, { Path } from 'react-native-svg';
import BottomSheet from './components/BottomSheet';
import TagPicker, { SelectedTagChips } from './components/TagPicker';
import SwipeExpense from './components/SwipeExpense';
import Toggle from './components/Toggle';
import { tagAppearance } from './expenseIcons';
import { readTags, type Tag } from './database';
import { deleteRecurring, frequencies, readRecurring, saveRecurring, type Frequency, type RecurringRule } from './recurring';

type Props = {
  database: SQLiteDatabase | null;
  revision: number;
  navigationScrollProps: Pick<ScrollViewProps, 'onScroll' | 'onScrollBeginDrag' | 'onScrollEndDrag' | 'scrollEventThrottle'>;
  onBack(): void;
  onChanged(): void;
};

type SheetPage = 'form' | 'schedule';

function formatNextDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(year !== new Date().getFullYear() ? { year: 'numeric' } : {}),
  });
}


export default function RecurringExpenses({ database, revision, onBack, onChanged, navigationScrollProps }: Props) {
  const [rules, setRules] = useState<RecurringRule[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<RecurringRule | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [pendingFrequency, setPendingFrequency] = useState<Frequency>('monthly');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const [page, setPage] = useState<SheetPage>('form');
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [openRuleId, setOpenRuleId] = useState<number | null>(null);
  const [deletingRule, setDeletingRule] = useState<RecurringRule | null>(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!database) return;
    let active = true;
    setLoading(true);
    Promise.all([readRecurring(database), readTags(database)])
      .then(([nextRules, nextTags]) => {
        if (!active) return;
        setRules(nextRules);
        setTags(nextTags);
        setError('');
      })
      .catch(() => { if (active) setError('Could not load recurring expenses.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [database, revision]);

  function openForm(rule?: RecurringRule) {
    setEditing(rule ?? null);
    setActive(rule?.active ?? true);
    setAmount(rule?.amount ?? '');
    setDescription(rule?.description ?? '');
    setFrequency(rule?.frequency ?? 'monthly');
    setSelectedTags(rule?.tagIds ?? []);
    setError('');
    setPage('form');
    setVisible(true);
  }

  async function submit() {
    if (!database || busy) return;
    setBusy(true);
    setError('');
    try {
      await saveRecurring(database, { amount, description, frequency, tagIds: selectedTags }, editing?.id, active);
      setVisible(false);
      onChanged();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save recurring expense.');
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!database || !deletingRule || busy) return;
    setBusy(true);
    setDeleteError('');
    try {
      await deleteRecurring(database, deletingRule.id);
      setDeletingRule(null);
      setOpenRuleId(null);
      onChanged();
    } catch {
      setDeleteError('Could not delete recurring expense. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const scheduleLabel = frequencies.find((item) => item.value === frequency)?.label;
  const selectedTagObjects = tags.filter((tag) => selectedTags.includes(tag.id));

  return (
    <>
      <ScrollView contentContainerStyle={styles.content} {...navigationScrollProps}>
        <View style={styles.header}>
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to More" style={styles.back}>
            <View style={styles.backCircle}>
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path d="M15 5L8 12L15 19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          </Pressable>
          <View style={styles.titleRow}>
            <Text style={styles.title} accessibilityRole="header">Recurring expenses</Text>
            <Pressable onPress={() => openForm()} accessibilityRole="button" accessibilityLabel="Create recurring expense" style={styles.add}>
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path d="M12 5V19M5 12H19" fill="none" stroke="#6654e8" strokeWidth={2.5} strokeLinecap="round" />
              </Svg>
            </Pressable>
          </View>
        </View>
        {loading && <ActivityIndicator accessibilityLabel="Loading recurring expenses" />}
        {!visible && !!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        {!loading && !error && rules.length === 0 && (
          <View style={styles.emptyState}>
            <Image
              source={require('../assets/recurring-empty.png')}
              style={styles.emptyIllustration}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
              accessible={false}
            />
            <Text accessibilityRole="header" style={styles.emptyTitle}>No recurring expenses yet</Text>
            <Text style={styles.emptyDescription}>Add an expense that repeats, and we’ll keep track of it for you.</Text>
            <Pressable accessibilityRole="button" onPress={() => openForm()} style={styles.emptyButton}>
              <Text style={styles.primaryText}>Add recurring expense</Text>
            </Pressable>
          </View>
        )}
        {!loading && rules.map((rule) => {
          const ruleTags = tags.filter((tag) => rule.tagIds.includes(tag.id));
          const appearance = tagAppearance(ruleTags[0]);
          const interval = frequencies.find((item) => item.value === rule.frequency)?.label;
          return (
            <View key={rule.id} style={styles.ruleCard}>
              <SwipeExpense
                itemLabel="recurring expense"
                open={openRuleId === rule.id}
                hint={false}
                onOpenChange={(open) => setOpenRuleId((current) => open ? rule.id : current === rule.id ? null : current)}
                onEdit={() => openForm(rule)}
                onDelete={() => {
                  setDeleteError('');
                  setDeletingRule(rule);
                }}
              >
                <View style={styles.expenseRow}>
                  <View style={[styles.expenseIcon, { backgroundColor: appearance.background }]} accessibilityElementsHidden importantForAccessibility="no">
                    {Platform.OS === 'ios' && <SymbolView name={appearance.icon} size={22} tintColor={appearance.color} style={styles.symbol} />}
                  </View>
                  <View style={styles.rowContent}>
                    <Text style={styles.label}>{rule.description || 'Recurring expense'}</Text>
                    {ruleTags.length > 0 && (
                      <View style={styles.tagRow}>
                        {ruleTags.map((tag) => {
                          const tagStyle = tagAppearance(tag);
                          return <View key={tag.id} style={[styles.tagChip, { backgroundColor: tagStyle.background }]}><Text style={[styles.tagText, { color: tagStyle.color }]}>{tag.name}</Text></View>;
                        })}
                      </View>
                    )}
                  </View>
                  <Text style={styles.amount}>₹{rule.amount.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</Text>
                </View>
                <View style={[styles.scheduleStrip, !rule.active && styles.scheduleStripPaused]}>
                  <View style={styles.scheduleDetail}>
                    {Platform.OS === 'ios' && (
                      <SymbolView
                        name="repeat"
                        size={14}
                        tintColor={rule.active ? '#5245a8' : '#696b7e'}
                        style={styles.scheduleIcon}
                        accessibilityElementsHidden
                        importantForAccessibility="no"
                      />
                    )}
                    <Text style={[styles.scheduleText, !rule.active && styles.scheduleTextPaused]}>{interval}</Text>
                  </View>
                  <View style={styles.scheduleDetail}>
                    {Platform.OS === 'ios' && (
                      <SymbolView
                        name={rule.active ? 'calendar' : 'pause.circle'}
                        size={14}
                        tintColor={rule.active ? '#5245a8' : '#696b7e'}
                        style={styles.scheduleIcon}
                        accessibilityElementsHidden
                        importantForAccessibility="no"
                      />
                    )}
                    <Text style={[styles.scheduleText, !rule.active && styles.scheduleTextPaused]}>
                      {rule.active ? `Next · ${formatNextDate(rule.nextDate)}` : 'Paused'}
                    </Text>
                  </View>
                </View>
              </SwipeExpense>
            </View>
          );
        })}
      </ScrollView>
      <BottomSheet
        visible={deletingRule !== null}
        onClose={() => { if (!busy) { setDeletingRule(null); setOpenRuleId(null); } }}
        closeLabel="Cancel delete recurring expense"
      >
        <View style={styles.deleteContent}>
          <Text accessibilityRole="header" style={styles.deleteTitle}>Delete recurring expense?</Text>
          <Text style={styles.deleteDescription}>Future expenses will no longer be created. Previously created expenses will remain.</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={confirmDelete} style={styles.deleteButton}>
            <Text style={styles.primaryText}>{busy ? 'Deleting…' : 'Delete recurring expense'}</Text>
          </Pressable>
          {!!deleteError && <Text accessibilityRole="alert" style={styles.error}>{deleteError}</Text>}
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => { setDeletingRule(null); setOpenRuleId(null); }} style={styles.secondary}>
            <Text style={styles.action}>Cancel</Text>
          </Pressable>
        </View>
      </BottomSheet>
      <BottomSheet visible={visible} onClose={() => { if (!busy) setVisible(false); }} closeLabel="Close recurring expense" keyboardAware initialHeightRatio={0.75}>
        <View style={styles.sheetContent}>
        <View style={styles.sheetHeader}>
          {page === 'form' ? (
            <Pressable onPress={() => setVisible(false)} disabled={busy} accessibilityRole="button" style={styles.headerSpacer}><Text style={styles.action}>Cancel</Text></Pressable>
          ) : <View style={styles.headerSpacer} />}
          <Text style={styles.sheetTitle}>{page === 'schedule' ? 'Select schedule' : editing ? 'Edit recurring expense' : 'Create recurring'}</Text>
          {page === 'schedule' ? (
            <Pressable accessibilityRole="button" style={[styles.headerSpacer, styles.headerDone]} onPress={() => { setFrequency(pendingFrequency); setPage('form'); }}>
              <Text style={styles.action}>Done</Text>
            </Pressable>
          ) : <View style={styles.headerSpacer} />}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
          {page === 'form' && <>
            <View style={styles.field}><Text style={styles.fieldLabel}>Amount</Text><TextInput accessibilityLabel="Amount" value={amount} onChangeText={setAmount} placeholder="Enter amount" keyboardType="decimal-pad" style={styles.input} /></View>
            <View style={styles.field}><Text style={styles.fieldLabel}>Description</Text><TextInput accessibilityLabel="Description" value={description} onChangeText={setDescription} placeholder="Optional" style={styles.input} /></View>
            <Pressable onPress={() => { Keyboard.dismiss(); setShowTagPicker(true); }} accessibilityRole="button" accessibilityLabel={`Select tags, ${selectedTags.length} selected`} style={styles.field}>
              <Text style={styles.fieldLabel}>Tags · Optional</Text>
              {selectedTagObjects.length ? <SelectedTagChips tags={selectedTagObjects} /> : <Text style={styles.input}>None</Text>}
            </Pressable>
            <Pressable onPress={() => { setPendingFrequency(frequency); setPage('schedule'); }} accessibilityRole="button" style={styles.field}><Text style={styles.fieldLabel}>Repeat</Text><Text style={styles.input}>{scheduleLabel}  ›</Text></Pressable>
            {editing && (
              <View style={styles.statusRow}>
                <View style={styles.statusText}>
                  <Text style={styles.label}>Active</Text>
                  <Text style={styles.hint}>{active ? 'Expenses will be created on schedule' : 'Recurring expense is paused'}</Text>
                </View>
                <Toggle label="Recurring expense active" value={active} disabled={busy} onChange={setActive} />
              </View>
            )}
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable onPress={submit} disabled={busy} accessibilityRole="button" style={styles.primary}><Text style={styles.primaryText}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create recurring expense'}</Text></Pressable>
          </>}
          {page === 'schedule' && <>
            {frequencies.map((item) => (
              <Pressable key={item.value} onPress={() => setPendingFrequency(item.value)} accessibilityRole="radio" accessibilityState={{ checked: pendingFrequency === item.value }} style={styles.option}>
                <Text style={styles.label}>{item.label}</Text>
                <View accessibilityElementsHidden importantForAccessibility="no" style={[styles.checkbox, pendingFrequency === item.value && styles.checkboxSelected]}>
                  {pendingFrequency === item.value && <Svg width={18} height={18} viewBox="0 0 20 20"><Path d="M4 10.5l4 4L16 5.5" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
                </View>
              </Pressable>
            ))}
          </>}

        </ScrollView>
        {showTagPicker && (
          <TagPicker
            tags={tags}
            selectedIds={selectedTags}
            onCancel={() => setShowTagPicker(false)}
            onApply={(ids) => {
              setSelectedTags(ids);
              setShowTagPicker(false);
            }}
          />
        )}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingBottom: 24 },
  emptyIllustration: { width: '100%', maxWidth: 300, height: 240, marginBottom: 8 },
  emptyTitle: { color: '#22205c', fontSize: 22, fontWeight: '700', textAlign: 'center' },
  emptyDescription: { color: '#66667a', fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10, maxWidth: 280 },
  emptyButton: { backgroundColor: '#6654e8', borderRadius: 12, paddingHorizontal: 22, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  header: { marginBottom: 24 },
  back: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, color: '#22205c', fontSize: 32, fontWeight: '700' },
  action: { color: '#6654e8', fontSize: 14, fontWeight: '600' },
  add: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  ruleCard: { marginBottom: 12, borderWidth: 1, borderColor: '#d9dcef', borderRadius: 12, overflow: 'hidden', backgroundColor: '#fff' },
  expenseRow: { minHeight: 72, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  expenseIcon: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  symbol: { width: 24, height: 24 },
  rowContent: { flex: 1, gap: 4 },
  label: { color: '#22205c', fontSize: 15, fontWeight: '500' },
  amount: { color: '#22205c', fontSize: 15, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  scheduleStrip: { marginHorizontal: 12, marginBottom: 12, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 9, backgroundColor: '#f3f1ff', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scheduleStripPaused: { backgroundColor: '#f0f1f5' },
  scheduleDetail: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  scheduleIcon: { width: 16, height: 16 },
  scheduleText: { color: '#5245a8', fontSize: 12, fontWeight: '600', flexShrink: 1 },
  scheduleTextPaused: { color: '#696b7e' },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  tagChip: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 },
  tagText: { fontSize: 11, fontWeight: '500' },
  deleteContent: { padding: 20 },
  deleteTitle: { color: '#22205c', fontSize: 20, fontWeight: '600', textAlign: 'center' },
  deleteDescription: { color: '#66667a', marginVertical: 20 },
  deleteButton: { backgroundColor: '#ac2046', borderRadius: 10, padding: 16, alignItems: 'center' },
  hint: { color: '#66667a', fontSize: 13, marginVertical: 5 },
  error: { color: '#a01830', fontSize: 14 },
  sheetContent: { flex: 1 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 16 },
  sheetTitle: { color: '#22205c', fontSize: 17, fontWeight: '700', textAlign: 'center', flex: 1 },
  headerSpacer: { width: 56 },
  headerDone: { alignItems: 'flex-end' },
  form: { gap: 10, paddingBottom: 28 },
  field: { backgroundColor: '#f2f3fa', borderRadius: 10, padding: 12 },
  statusRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusText: { flex: 1 },
  fieldLabel: { color: '#66667a', fontSize: 12 },
  input: { color: '#22205c', fontSize: 16, minHeight: 30 },
  option: { minHeight: 56, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: '#d9dcef', backgroundColor: '#f8faff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  checkbox: { width: 24, height: 24, borderWidth: 1, borderColor: '#66667a', borderRadius: 5, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  checkboxSelected: { borderColor: '#6654e8', backgroundColor: '#6654e8' },
  primary: { minHeight: 48, borderRadius: 10, backgroundColor: '#6654e8', alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: 'white', fontWeight: '600', fontSize: 15 },
  secondary: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
