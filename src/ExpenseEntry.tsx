import { requireNativeModule } from 'expo';
import { Host, Icon as NativeIcon } from '@expo/ui';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Keyboard,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import Svg, { Path } from 'react-native-svg';
import { readTags, saveExpenses, Tag, validateExpense } from './database';
import BottomSheet from './components/BottomSheet';
import { tagAppearance } from './expenseIcons';

type Draft = {
  amount: string;
  date: string;
  description: string;
  tagIds: string[];
};
type Page = 'capture' | 'review' | 'edit' | 'dateOptions' | 'calendar' | 'selectTags';
const local = requireNativeModule<{
  availability(): Promise<string>;
  extract(input: string, tags: Tag[]): Promise<Draft[]>;
}>('LocalIntelligence');
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function relativeDate(value: string) {
  if (value === today()) return 'Today';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (value === dateKey(yesterday)) return 'Yesterday';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
const blankDraft = (): Draft => ({
  amount: '',
  date: today(),
  description: '',
  tagIds: [],
});
const expenseExamples = [
  '200 rupees on fruit',
  '100 rupees on tea',
  '450 rupees on groceries',
  '80 rupees on coffee',
  '300 rupees on lunch',
  '150 rupees on a taxi',
  '250 rupees on vegetables',
  '120 rupees on snacks',
  '500 rupees on fuel',
  '60 rupees on milk',
];

function formatPaise(paise: bigint) {
  return `₹${paise / BigInt(100)}.${String(paise % BigInt(100)).padStart(2, '0')}`;
}

function amountInPaise(amount: string): bigint | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) return null;
  const [whole, fraction = ''] = amount.split('.');
  return BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, '0'));
}

function ExpenseTagChip({ tag }: { tag: Tag }) {
  const appearance = tagAppearance(tag);

  return (
    <View style={[styles.tagChip, { backgroundColor: appearance.background }]}>
      {Platform.OS === 'ios' && (
        <Host style={styles.tagChipIcon}>
          <NativeIcon
            name={appearance.icon}
            size={18}
            color={appearance.color}
            style={styles.tagChipIcon}
          />
        </Host>
      )}
      <Text style={[styles.tagText, { color: appearance.color }]}>{tag.name}</Text>
    </View>
  );
}

export default function ExpenseEntry({
  db,
  savedExpense,
  onClose,
  onSaved,
}: {
  db: SQLiteDatabase;
  savedExpense?: import('./database').Expense;
  onClose(): void;
  onSaved(): void;
}) {
  const [page, setPage] = useState<Page>(savedExpense ? 'edit' : 'capture');
  const [input, setInput] = useState('');
  const [example] = useState(
    () => expenseExamples[Math.floor(Math.random() * expenseExamples.length)],
  );
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [draft, setDraft] = useState<Draft>(() => savedExpense ? {
    amount: savedExpense.amount, date: savedExpense.date,
    description: savedExpense.description ?? '', tagIds: savedExpense.tags.map((tag) => tag.id),
  } : blankDraft());
  const [editing, setEditing] = useState<number | null>(null);
  const [manual, setManual] = useState(Boolean(savedExpense));
  const [tags, setTags] = useState<Tag[]>([]);
  const [pendingTagIds, setPendingTagIds] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');
  const matchingTags = tags.filter((tag) =>
    tag.name.toLocaleLowerCase().includes(tagSearch.trim().toLocaleLowerCase()),
  );
  const selectedTags = tags.filter((tag) => draft.tagIds.includes(tag.id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [amountTouched, setAmountTouched] = useState(false);
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [availableHeight, setAvailableHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [footerHeight, setFooterHeight] = useState(0);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const amountValidationError = validateExpense({
    ...draft,
    date: '2000-01-01',
    description: draft.description || null,
  });
  const dateValidationError = validateExpense({
    ...draft,
    amount: '1',
    description: draft.description || null,
  });
  const showAmountError =
    (amountTouched || validationAttempted || (manual && draft.amount.length > 0)) &&
    amountValidationError !== null;
  const showDateError =
    (manual || validationAttempted) && dateValidationError !== null;
  const saveDisabled =
    busy || (manual && (amountValidationError !== null || dateValidationError !== null));
  const amounts = drafts.map((item) => amountInPaise(item.amount));
  const total = amounts.every((amount) => amount !== null)
    ? amounts.reduce<bigint>((sum, amount) => sum + (amount ?? BigInt(0)), BigInt(0))
    : null;
  const position = useRef(new Animated.Value(0)).current;
  const overdrag = useRef(new Animated.Value(0)).current;
  const positionValue = useRef(0);
  const dragStart = useRef(0);
  const heights = useRef({ collapsed: 0, expanded: 0 });
  const reduceMotionRef = useRef(false);
  const saving = useRef(false);
  const requestId = useRef(0);

  const settle = (target: number, velocity = 0) => {
    setExpanded(target === 1);
    if (reduceMotionRef.current) {
      position.setValue(target);
      overdrag.setValue(0);
      return;
    }
    Animated.spring(position, {
      toValue: target,
      velocity,
      useNativeDriver: false,
      bounciness: 0,
      speed: 18,
    }).start();
    Animated.spring(overdrag, {
      toValue: 0,
      useNativeDriver: false,
      bounciness: 0,
      speed: 18,
    }).start();
  };

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) reduceMotionRef.current = value;
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (value) => {
        reduceMotionRef.current = value;
      },
    );
    const listener = position.addListener(({ value }) => {
      positionValue.current = value;
    });
    return () => {
      mounted = false;
      subscription.remove();
      position.removeListener(listener);
    };
  }, [position]);
  const expandedHeight = Math.max(0, availableHeight * 0.95);
  const collapsedHeight = Math.min(
    expandedHeight,
    Math.max(340, contentHeight + 150 + (page === 'review' ? footerHeight : 0)),
  );
  heights.current = { collapsed: collapsedHeight, expanded: expandedHeight };
  const sheetGesture = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 10,
      onPanResponderGrant: () => {
        position.stopAnimation((value) => {
          dragStart.current = value;
        });
      },
      onPanResponderMove: (_, gesture) => {
        const distance = heights.current.expanded - heights.current.collapsed;
        if (distance > 0)
          position.setValue(
            Math.max(0, Math.min(1, dragStart.current - gesture.dy / distance)),
          );
        overdrag.setValue(
          Math.max(0, gesture.dy - dragStart.current * distance),
        );
      },
      onPanResponderRelease: (_, gesture) => {
        const distance = heights.current.expanded - heights.current.collapsed;
        const distanceToCollapsed = dragStart.current * distance;
        if (gesture.dy > distanceToCollapsed + 75 && !saving.current) {
          requestId.current += 1;
          onClose();
          return;
        }
        const target =
          Math.abs(gesture.vy) > 0.4
            ? gesture.vy < 0
              ? 1
              : 0
            : positionValue.current >= 0.5
              ? 1
              : 0;
        settle(target, distance > 0 ? -gesture.vy / distance : 0);
      },
      onPanResponderTerminate: () =>
        settle(positionValue.current >= 0.5 ? 1 : 0),
    }),
  ).current;
  const active = useRef(true);

  useEffect(() => {
    readTags(db)
      .then(setTags)
      .catch(() => setError('Could not load tags.'));
    return () => {
      active.current = false;
    };
  }, [db]);

  const cancel = () => {
    if (!saving.current) {
      requestId.current += 1;
      onClose();
    }
  };

  function cancelEdit() {
    Keyboard.dismiss();
    setError('');
    setPage('review');
  }

  async function extract() {
    if (!input.trim() || busy) return;
    setBusy(true);
    setError('');
    const request = ++requestId.current;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        local.availability().then((status) => {
          if (!active.current || request !== requestId.current)
            throw new Error('Extraction cancelled.');
          if (status !== 'available')
            throw new Error(
              `On-device AI is unavailable (${status}). Please enter the expense manually.`,
            );
          return local.extract(input, tags);
        }),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () =>
              reject(
                new Error(
                  'AI extraction took too long. Please try again or enter the expense manually.',
                ),
              ),
            10000,
          );
        }),
      ]);
      if (!active.current || request !== requestId.current) return;
      if (!result.length) setError('No expenses found.');
      else if (result.some((item) => !item.amount.trim()))
        setError('No amount was provided for at least one expense.');
      else {
        setDrafts(result);
        setPage('review');
      }
    } catch (e) {
      if (active.current && request === requestId.current) {
        requestId.current += 1;
        setError(
          e instanceof Error
            ? e.message
            : 'AI is unavailable. Please enter the expense manually.',
        );
        setBusy(false);
      }
    } finally {
      if (timeout) clearTimeout(timeout);
      if (active.current && request === requestId.current) setBusy(false);
    }
  }

  function edit(index: number | null, isManual = false) {
    setEditing(index);
    setDraft(index === null ? blankDraft() : { ...drafts[index] });
    setManual(isManual);
    setAmountTouched(false);
    setValidationAttempted(false);
    setError('');
    setPage('edit');
  }

  function openDateOptions() {
    Keyboard.dismiss();
    setError('');
    setPage('dateOptions');
  }

  function openTagSelection() {
    Keyboard.dismiss();
    setPendingTagIds([...draft.tagIds]);
    setTagSearch('');
    setPage('selectTags');
  }

  function applyTagSelection() {
    Keyboard.dismiss();
    setDraft((previous) => ({ ...previous, tagIds: pendingTagIds }));
    setPage('edit');
  }

  function chooseDate(date: string) {
    setDraft((previous) => ({ ...previous, date }));
    setPage('edit');
  }

  function openCalendar() {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(draft.date);
    const selected = parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, 1) : new Date();
    setCalendarMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
    setPage('calendar');
  }

  function confirmDraft() {
    const message = validateExpense({
      ...draft,
      description: draft.description || null,
    });
    if (message) {
      setValidationAttempted(true);
      return;
    }
    if (manual) {
      void save([draft]);
      return;
    }
    setDrafts((previous) =>
      editing === null
        ? [...previous, draft]
        : previous.map((item, index) => (index === editing ? draft : item)),
    );
    setError('');
    setPage('review');
  }

  async function save(expenses: Draft[] = drafts) {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      if (savedExpense) {
        const { updateExpense } = await import('./database');
        await updateExpense(db, savedExpense.id, { ...expenses[0], description: expenses[0].description || null });
      } else await saveExpenses(
        db,
        expenses.map((item) => ({
          ...item,
          description: item.description || null,
        })),
      );
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save expenses.');
    } finally {
      saving.current = false;
      if (active.current) setBusy(false);
    }
  }
  return (
    <BottomSheet visible onClose={cancel} closeLabel="Close expense entry" keyboardAware customSurface>
        <View
          style={styles.sheetArea}
          onLayout={(event) =>
            setAvailableHeight(event.nativeEvent.layout.height)
          }
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel="Close expense entry"
            onPress={cancel}
          />
          <Animated.View
            accessibilityElementsHidden={page === 'selectTags'}
            importantForAccessibility={page === 'selectTags' ? 'no-hide-descendants' : 'auto'}
            pointerEvents={page === 'selectTags' ? 'none' : 'auto'}
            style={[
              styles.sheet,
              { transform: [{ translateY: overdrag }] },
              availableHeight > 0 && {
                height: position.interpolate({
                  inputRange: [0, 1],
                  outputRange: [collapsedHeight, expandedHeight],
                  extrapolate: 'clamp',
                }),
                maxHeight: expandedHeight,
              },
            ]}
          >
            <View {...sheetGesture.panHandlers}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  expanded ? 'Collapse sheet' : 'Expand sheet'
                }
                accessibilityState={{ expanded }}
                onPress={() => settle(expanded ? 0 : 1)}
                style={styles.handleTarget}
              >
                <View style={styles.handle} />
              </Pressable>
            </View>
            <View style={styles.header}>
              <Pressable onPress={page === 'dateOptions' || page === 'calendar' ? () => setPage('edit') : page === 'edit' && !manual ? cancelEdit : cancel} disabled={saving.current}>
                <Text style={styles.link}>Cancel</Text>
              </Pressable>
              <Text style={styles.title}>
                {page === 'review' ? 'Review expenses' : page === 'dateOptions' ? 'Expense date' : page === 'calendar' ? 'Choose date' : page === 'edit' && (editing !== null || savedExpense) ? 'Edit expense' : 'Add expense'}
              </Text>
              <View style={{ width: 45 }} />
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="interactive"
              automaticallyAdjustKeyboardInsets={false}
              onContentSizeChange={(_, height) => setContentHeight(height)}
            >
              {page === 'capture' && (
                <>
                  <View>
                    <Text
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      style={[styles.field, styles.description, styles.descriptionMeasurement]}
                    >
                      {input ? `${input}\n` : ' '}
                    </Text>
                    <TextInput
                      accessibilityLabel="Describe an expense"
                      multiline
                      scrollEnabled={false}
                      value={input}
                      onChangeText={setInput}
                      style={[
                        styles.field,
                        styles.description,
                        StyleSheet.absoluteFill,
                      ]}
                    />
                    {!input && (
                      <View pointerEvents="none" style={styles.placeholder}>
                        <Text numberOfLines={1} style={styles.placeholderText}>
                          {example}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Pressable
                    style={styles.primary}
                    disabled={busy || !input.trim()}
                    accessibilityRole="button"
                    accessibilityLabel="Review"
                    accessibilityState={{ disabled: busy || !input.trim(), busy }}
                    onPress={extract}
                  >
                    {busy ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <Text style={styles.primaryText}>Review</Text>
                    )}
                  </Pressable>
                  <Pressable
                    style={styles.secondary}
                    disabled={busy}
                    onPress={() => edit(null, true)}
                  >
                    <Text style={styles.link}>Enter manually</Text>
                  </Pressable>
                </>
              )}
              {page === 'review' && (
                <>
                  {!!input.trim() && <View style={styles.originalDescription}>
                    <Text style={styles.originalLabel}>Your description</Text>
                    <Text style={styles.originalText}>{input}</Text>
                  </View>}
                  <Text style={styles.label}>
                    {drafts.length} expenses to save
                  </Text>
                  {drafts.map((item, index) => (
                    <View style={styles.card} key={index}>
                      <View style={styles.reviewHeading}>
                        <Text style={styles.reviewName}>{item.description || 'Expense'}</Text>
                        <Text style={styles.reviewAmount}>{amounts[index] === null ? item.amount : formatPaise(amounts[index]!)}</Text>
                      </View>
                      <View style={styles.reviewMeta}>
                        <Text style={styles.reviewDate}>{relativeDate(item.date)}</Text>
                        {tags.filter((tag) => item.tagIds.includes(tag.id)).map((tag) => (
                          <ExpenseTagChip key={tag.id} tag={tag} />
                        ))}
                      </View>
                      <View style={styles.row}>
                        <Pressable onPress={() => edit(index)}>
                          <Text style={styles.link}>Edit details</Text>
                        </Pressable>
                        <Pressable
                          onPress={() =>
                            setDrafts((previous) =>
                              previous.filter((_, i) => i !== index),
                            )
                          }
                        >
                          <Text style={styles.error}>Remove</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}
                  <Pressable
                    style={styles.secondary}
                    onPress={() => edit(null)}
                  >
                    <Text style={styles.link}>+ Add another expense</Text>
                  </Pressable>
                </>
              )}
              {(page === 'edit' || page === 'selectTags') && (
                <>
                  <Text style={styles.label}>Amount</Text>
                  <TextInput
                    accessibilityLabel="Amount"
                    keyboardType="decimal-pad"
                    value={draft.amount}
                    onChangeText={(amount) => setDraft({ ...draft, amount })}
                    onBlur={() => setAmountTouched(true)}
                    placeholder="Enter amount"
                    style={[styles.field, showAmountError && styles.fieldInvalid]}
                  />
                  {showAmountError && (
                    <Text accessibilityRole="alert" style={styles.error}>
                      {amountValidationError}
                    </Text>
                  )}
                  <Text style={styles.label}>Date</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Date, ${relativeDate(draft.date)}`}
                    onPress={openDateOptions}
                    style={[styles.field, showDateError && styles.fieldInvalid]}
                  >
                    <Text style={styles.dateValue}>{relativeDate(draft.date)}</Text>
                  </Pressable>
                  {showDateError && (
                    <Text accessibilityRole="alert" style={styles.error}>
                      {dateValidationError}
                    </Text>
                  )}
                  <Text style={styles.label}>Description · Optional</Text>
                  <TextInput
                    accessibilityLabel="Description"
                    value={draft.description}
                    onChangeText={(description) =>
                      setDraft({ ...draft, description })
                    }
                    style={styles.field}
                  />
                  <Text style={styles.label}>Tags · Optional</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Select tags, ${draft.tagIds.length} selected`}
                    onPress={openTagSelection}
                    style={[styles.field, styles.selectedTagsField]}
                  >
                    {selectedTags.length === 0 ? (
                      <Text style={styles.dateValue}>None</Text>
                    ) : (
                      <View style={styles.selectedTagsRow}>
                        {selectedTags.slice(0, 3).map((tag) => (
                          <ExpenseTagChip key={tag.id} tag={tag} />
                        ))}
                        {selectedTags.length > 3 && (
                          <View style={styles.tagOverflowChip}>
                            <Text style={styles.tagOverflowText}>+{selectedTags.length - 3}</Text>
                          </View>
                        )}
                      </View>
                    )}
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: saveDisabled }}
                    style={[styles.primary, saveDisabled && styles.primaryDisabled]}
                    disabled={saveDisabled}
                    onPress={confirmDraft}
                  >
                    <Text style={[styles.primaryText, saveDisabled && styles.primaryDisabledText]}>
                      {manual ? 'Save expense' : 'Done'}
                    </Text>
                  </Pressable>
                </>
              )}
              {page === 'dateOptions' && (
                <>
                  <Pressable style={styles.secondary} onPress={() => chooseDate(today())}><Text style={styles.link}>Today · {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</Text></Pressable>
                  <Pressable style={styles.secondary} onPress={() => { const date = new Date(); date.setDate(date.getDate() - 1); chooseDate(dateKey(date)); }}><Text style={styles.link}>Yesterday</Text></Pressable>
                  <Pressable style={styles.primary} onPress={openCalendar}><Text style={styles.primaryText}>Choose a custom date</Text></Pressable>
                  <Pressable style={styles.secondary} onPress={() => setPage('edit')}><Text style={styles.link}>Back</Text></Pressable>
                </>
              )}
              {page === 'calendar' && (
                <>
                  <View style={styles.calendarHeading}>
                    <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} style={styles.calendarArrow}><Text style={styles.link}>‹</Text></Pressable>
                    <Text style={styles.reviewName}>{calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} style={styles.calendarArrow}><Text style={styles.link}>›</Text></Pressable>
                  </View>
                  <View style={styles.calendarGrid}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <Text key={day} style={styles.weekday}>{day}</Text>)}
                    {Array.from({ length: calendarMonth.getDay() }, (_, index) => <View key={`empty-${index}`} style={styles.calendarCell} />)}
                    {Array.from({ length: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate() }, (_, index) => {
                      const date = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), index + 1);
                      const key = dateKey(date);
                      const selected = key === draft.date;
                      return <Pressable key={key} accessibilityRole="button" accessibilityLabel={date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} accessibilityState={{ selected }} style={[styles.calendarCell, selected && styles.calendarSelected]} onPress={() => chooseDate(key)}><Text style={styles.dateValue}>{index + 1}</Text></Pressable>;
                    })}
                  </View>
                  <Text style={styles.calendarCaption}>Selected: {relativeDate(draft.date)}</Text>
                  <Pressable style={styles.secondary} onPress={() => setPage('edit')}><Text style={styles.link}>Cancel</Text></Pressable>
                </>
              )}
              {busy && saving.current && (
                <View>
                  <ActivityIndicator />
                  <Text style={styles.hint}>
                    Saving expenses…
                  </Text>
                </View>
              )}
              {error ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
              ) : null}
            </ScrollView>
            {page === 'review' && (
              <View style={styles.reviewFooter} onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
                <View style={styles.reviewHeading}>
                  <Text style={styles.reviewName}>Total</Text>
                  <Text style={styles.reviewAmount}>{total === null ? '—' : formatPaise(total)}</Text>
                </View>
                <Pressable style={styles.saveButton} disabled={busy || !drafts.length} onPress={() => void save()}>
                  <Text style={styles.primaryText}>Save {drafts.length} {drafts.length === 1 ? 'expense' : 'expenses'}</Text>
                </Pressable>
              </View>
            )}
          </Animated.View>
          {page === 'selectTags' && (
            <BottomSheet
              visible
              inline
              initialHeightRatio={0.5}
              closeLabel="Close tag selection"
              onClose={() => { Keyboard.dismiss(); setPage('edit'); }}
            >
              <View style={styles.tagSelectionHeader}>
                <Pressable accessibilityRole="button" style={styles.tagHeaderAction} onPress={() => { Keyboard.dismiss(); setPage('edit'); }}>
                  <Text style={styles.link}>Cancel</Text>
                </Pressable>
                <Text style={[styles.title, styles.tagHeaderTitle]}>Select tags</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Done, ${pendingTagIds.length} tags selected`}
                  onPress={applyTagSelection}
                  style={[styles.tagHeaderAction, styles.tagHeaderDone]}
                >
                  <Text style={styles.link}>Done ({pendingTagIds.length})</Text>
                </Pressable>
              </View>
              {tags.length > 8 && (
                <TextInput
                  accessibilityLabel="Search tags"
                  placeholder="Search tags"
                  placeholderTextColor="#66667a"
                  value={tagSearch}
                  onChangeText={setTagSearch}
                  autoCorrect={false}
                  style={[styles.field, styles.tagSearch]}
                />
              )}
              <ScrollView style={styles.tagSelectionList} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
                  {tags.length === 0 && (
                    <Text style={styles.hint}>No tags available.</Text>
                  )}
                  {tags.length > 0 && matchingTags.length === 0 && (
                    <Text style={styles.hint}>No matching tags.</Text>
                  )}
                  {matchingTags.map((tag) => {
                    const selected = pendingTagIds.includes(tag.id);
                    const appearance = tagAppearance(tag);
                    return (
                      <Pressable
                        key={tag.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: selected }}
                        accessibilityLabel={tag.name}
                        style={styles.tagOption}
                        onPress={() => setPendingTagIds((previous) => selected
                          ? previous.filter((id) => id !== tag.id)
                          : [...previous, tag.id])}
                      >
                        <View style={[styles.tagOptionIcon, { backgroundColor: appearance.background }]}>
                          {Platform.OS === 'ios' && (
                            <Host style={styles.tagIconHost}>
                              <NativeIcon name={appearance.icon} size={16} color={appearance.color} style={styles.tagIconHost} />
                            </Host>
                          )}
                        </View>
                        <Text style={styles.tagOptionName}>{tag.name}</Text>
                        <View
                          accessibilityElementsHidden
                          importantForAccessibility="no"
                          style={[styles.tagCheckbox, selected && styles.tagCheckboxChecked]}
                        >
                          {selected && (
                            <Svg width={20} height={20} viewBox="0 0 20 20">
                              <Path
                                d="M4 10.5l4 4L16 5.5"
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </Svg>
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
              </ScrollView>
            </BottomSheet>
          )}
        </View>
    </BottomSheet>
  );
}
const styles = StyleSheet.create({
  sheetArea: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  expandedSheet: { height: '95%', maxHeight: '95%' },
  handleTarget: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -12,
    marginBottom: -12,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: '#e0dfeb',
    borderRadius: 2,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 18,
  },
  title: { color: '#22205c', fontWeight: '600', fontSize: 20 },
  field: {
    borderColor: '#deddeb',
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: '#f6f7fc',
    padding: 14,
    color: '#22205c',
    fontSize: 16,
  },
  fieldInvalid: { borderColor: '#b00020', backgroundColor: '#fff1f2' },
  placeholder: { position: 'absolute', left: 15, right: 15, top: 15 },
  placeholderText: { color: '#66667a', fontSize: 16 },
  description: {
    minHeight: 48,
    width: '100%',
    textAlignVertical: 'top',
    borderColor: '#6654e8',
  },
  descriptionMeasurement: { opacity: 0 },
  label: { color: '#22205c', fontWeight: '600', marginVertical: 10 },
  hint: { color: '#66667a', marginVertical: 8 },
  primary: {
    backgroundColor: '#6654e8',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  primaryText: { color: 'white', fontWeight: '600' },
  primaryDisabled: { backgroundColor: '#e9e7ff' },
  primaryDisabledText: { color: '#66667a' },
  secondary: {
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: '#eeecff',
    borderRadius: 12,
  },
  link: { color: '#6654e8', fontWeight: '600' },
  card: {
    borderColor: '#e0dfeb',
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
  },
  originalDescription: { backgroundColor: '#f6f7fc', borderColor: '#e0dfeb', borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 8 },
  originalLabel: { color: '#66667a', fontSize: 12, fontWeight: '600', marginBottom: 6 },
  originalText: { color: '#66667a', fontSize: 14 },
  reviewHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  reviewName: { color: '#22205c', fontSize: 16, fontWeight: '600', flexShrink: 1 },
  reviewAmount: { color: '#22205c', fontSize: 16, fontWeight: '600' },
  reviewMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  reviewDate: { color: '#66667a', fontSize: 13 },
  tagChip: {
    minHeight: 36,
    borderRadius: 18,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagText: { color: '#6654e8', fontSize: 14 },
  tagChipIcon: { width: 20, height: 20 },
  selectedTagsField: { minHeight: 52, justifyContent: 'center' },
  selectedTagsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  tagOverflowChip: {
    minWidth: 36,
    minHeight: 36,
    paddingHorizontal: 5,
    borderRadius: 18,
    backgroundColor: '#e9e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagOverflowText: { color: '#4d3aaa', fontSize: 11, fontWeight: '600' },
  tagOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderRadius: 10,
    backgroundColor: '#f0f2fa',
  },
  tagSearch: { marginBottom: 12 },
  tagSelectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tagSelectionList: { flex: 1 },
  tagHeaderAction: { minWidth: 80 },
  tagHeaderTitle: { flex: 1, textAlign: 'center' },
  tagHeaderDone: { alignItems: 'flex-end' },
  tagOptionIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
  },
  tagIconHost: { width: 20, height: 20 },
  tagOptionName: { flex: 1, color: '#22205c', fontSize: 15 },
  tagCheckbox: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: '#66667a',
    borderRadius: 6,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagCheckboxChecked: {
    borderColor: '#6654e8',
    backgroundColor: '#6654e8',
  },
  reviewFooter: { borderTopWidth: 1, borderTopColor: '#e0dfeb', paddingTop: 12, marginTop: 12 },
  dateValue: { color: '#22205c', fontSize: 16 },
  calendarHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  calendarArrow: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', textAlign: 'center', color: '#66667a', fontSize: 12, paddingVertical: 8 },
  calendarCell: { width: '14.2857%', height: 44, alignItems: 'center', justifyContent: 'center' },
  calendarSelected: { backgroundColor: '#e9e7ff', borderRadius: 12 },
  calendarCaption: { textAlign: 'center', color: '#66667a', marginTop: 12 },
  saveButton: { backgroundColor: '#6654e8', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  error: { color: '#b00020', marginTop: 12 },
});
