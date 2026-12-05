import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { requireNativeModule } from 'expo';
import { expenseIconOptions } from './expenseIconOptions';
import { createTag, readTags, replaceDeveloperTestData, updateTag, type Tag } from './database';
import { testScenarios, type TestScenario } from './fixtures';
import BottomSheet from './components/BottomSheet';
import { tagPaletteForeground } from './expenseIcons';

const localSymbols = requireNativeModule<{ availableSymbols?: (names: string[]) => Promise<string[]> }>('LocalIntelligence');

type Props = {
  visible: boolean;
  database: SQLiteDatabase | null;
  isTestDatabase: boolean;
  onClose(): void;
  onSelectDatabase(test: boolean): Promise<void>;
  onDataChanged(): void;
  initialPage?: 'more' | 'create';
  editingTag?: Tag | null;
};

export default function MoreSheet({
  visible,
  database,
  isTestDatabase,
  onClose,
  onSelectDatabase,
  onDataChanged,
  initialPage = 'more',
  editingTag = null,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [page, setPage] = useState<'more' | 'tags' | 'create' | 'icons'>('more');
  const [tags, setTags] = useState<Tag[]>([]);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<string | null>(null);
  const [pendingIcon, setPendingIcon] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [availableSymbols, setAvailableSymbols] = useState<string[] | null>(null);
  const [color, setColor] = useState('#6654E8');
  const colors = ['#D5CEFA', '#BCE8D2', '#BFE0F7', '#FFD2BA', '#F4C6DB', '#E9DEA9', '#BDE7E7', '#D6DDE8', '#F2C7BE'];
  const previousColors = ['#E9E5FF', '#DDF4E9', '#DDEFFC', '#FFE8DA', '#FBE1ED', '#F4EDCD'];

  useEffect(() => {
    if (page !== 'icons' || availableSymbols !== null) return;
    if (!localSymbols.availableSymbols) {
      setMessage('The app needs a new development build to load icons.');
      return;
    }
    let active = true;
    localSymbols.availableSymbols([...new Set(expenseIconOptions.map((option) => option.symbol))]).then((names) => {
      if (active) setAvailableSymbols(names);
    }).catch(() => {
      if (active) setMessage('Could not load available icons.');
    });
    return () => { active = false; };
  }, [page, availableSymbols]);

  const filteredSymbols = useMemo(() => {
    const query = search.trim().toLowerCase();
    const available = new Set(availableSymbols ?? []);
    return expenseIconOptions.filter((option) =>
      available.has(option.symbol) &&
      (option.label.toLowerCase().includes(query) || option.symbol.toLowerCase().includes(query.replace(/\s+/g, '.'))),
    );
  }, [availableSymbols, search]);

  useEffect(() => {
    if (visible) {
      setPage(initialPage);
      setName(editingTag?.name ?? '');
      setIcon(editingTag?.icon ?? null);
      setColor(editingTag?.color ?? '#D5CEFA');
    }
    setMessage('');
  }, [visible, initialPage, editingTag]);

  useEffect(() => {
    if (!visible || !database || page !== 'tags') return;
    let active = true;
    readTags(database).then((result) => {
      if (active) setTags(result);
    }).catch(() => {
      if (active) setMessage('Could not load tags.');
    });
    return () => { active = false; };
  }, [visible, database, page]);

  async function saveTag() {
    if (!database || !name.trim() || (!icon && !editingTag) || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const tag = {
        id: editingTag?.id ?? `tag-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name,
        icon,
        color,
      };
      if (editingTag) {
        await updateTag(database, tag);
      } else {
        await createTag(database, tag);
      }
      onDataChanged();
      onClose();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not create tag.');
    } finally {
      setBusy(false);
    }
  }
  const scenarios = useMemo(
    () => visible && isTestDatabase ? testScenarios() : [],
    [visible, isTestDatabase],
  );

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
    <BottomSheet
      key={page === 'icons' ? 'icon-picker' : 'more-sheet'}
      visible={visible}
      onClose={() => { if (!busy) onClose(); }}
      closeLabel="Close More"
      initialHeightRatio={page === 'icons' ? 0.85 : undefined}
      keyboardAware
    >
          <View style={styles.header}>
            {page !== 'more' && page !== 'tags' && (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: page === 'icons' && !pendingIcon }}
                disabled={busy || (page === 'icons' && !pendingIcon)}
                onPress={() => {
                  if (page === 'icons') {
                    setIcon(pendingIcon);
                    setPage('create');
                  } else {
                    onClose();
                  }
                }}
                style={styles.headerAction}
              >
                <Text style={[styles.action, page === 'icons' && !pendingIcon && styles.disabledText]}>
                  {page === 'icons' ? 'Done' : 'Cancel'}
                </Text>
              </Pressable>
            )}
            <Text accessibilityRole="header" style={styles.title}>
              {page === 'more' ? 'More' : page === 'tags' ? 'Tags' : page === 'create' ? (editingTag ? 'Edit tag' : 'Create tag') : 'Choose an icon'}
            </Text>
            {(page === 'more' || page === 'tags') && <Pressable accessibilityRole="button" onPress={() => {
              setMessage('');
              if (busy) return;
              if (page === 'more') onClose();
              else setPage('more');
            }}>
              <Text style={styles.action}>{page === 'more' ? 'Done' : 'Back'}</Text>
            </Pressable>}
          </View>
          {page === 'more' && (
            <View style={styles.section}>
              <Pressable accessibilityRole="button" style={styles.row} onPress={() => setPage('tags')}>
                <Text style={styles.action}>Tags ›</Text>
              </Pressable>
            </View>
          )}
          {page === 'tags' && (
            <ScrollView contentContainerStyle={styles.section}>
              <Pressable accessibilityRole="button" style={styles.row} onPress={() => {
                setName('');
                setIcon(null);
                setColor(colors[0]);
                setPage('create');
              }}>
                <Text style={styles.action}>+ Create tag</Text>
              </Pressable>
              {tags.map((tag) => <Text key={tag.id} style={styles.row}>{tag.name}</Text>)}
            </ScrollView>
          )}
          {page === 'create' && (
            <View style={styles.section}>
              <View style={styles.nameField}>
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput accessibilityLabel="Tag name" placeholder="Enter tag name" placeholderTextColor="#66667a" value={name} onChangeText={setName} style={styles.nameInput} />
              </View>
              <Text style={styles.fieldHeading}>Preview</Text>
              <View style={[styles.preview, { backgroundColor: color }]}>
                {icon && <SymbolView name={icon as ComponentProps<typeof SymbolView>['name']} size={18} tintColor={tagPaletteForeground(color)} style={styles.symbol} />}
                <Text style={styles.previewText}>{name || 'Tag name'}</Text>
              </View>
              <Pressable accessibilityRole="button" style={styles.iconField} onPress={() => {
                setPendingIcon(icon);
                setSearch('');
                setPage('icons');
              }}>
                <Text style={styles.previewText}>{expenseIconOptions.find((item) => item.symbol === icon)?.label ?? (icon || 'Choose an icon')}</Text>
                <Text style={styles.action}>›</Text>
              </Pressable>
              <Text style={styles.fieldHeading}>Background color</Text>
              <View style={styles.colors}>
                {colors.map((option, index) => (
                  <Pressable key={option} accessibilityRole="button" accessibilityLabel={option} accessibilityState={{ selected: color.toUpperCase() === option || color.toUpperCase() === previousColors[index] }} onPress={() => setColor(option)} style={[styles.swatch, { backgroundColor: option }]}>
                    {(color.toUpperCase() === option || color.toUpperCase() === previousColors[index]) && <Text style={{ color: '#6654e8' }}>✓</Text>}
                  </Pressable>
                ))}
              </View>
              <Pressable accessibilityRole="button" disabled={!name.trim() || (!icon && !editingTag) || busy} style={[styles.saveButton, (!name.trim() || (!icon && !editingTag) || busy) && styles.saveDisabled]} onPress={() => void saveTag()}>
                <Text style={styles.saveText}>{editingTag ? 'Save changes' : 'Create tag'}</Text>
              </Pressable>
            </View>
          )}
          {page === 'icons' && (
            <View style={styles.picker}>
              <TextInput accessibilityLabel="Search icons" placeholder="Search icons" value={search} onChangeText={setSearch} style={styles.input} />
              {availableSymbols === null ? <ActivityIndicator accessibilityLabel="Loading icons" /> : (
                <FlatList
                  data={filteredSymbols}
                  numColumns={3}
                  keyExtractor={(item) => `${item.label}-${item.symbol}`}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.iconList}
                  ListEmptyComponent={<Text style={styles.detail}>No icons found.</Text>}
                  renderItem={({ item }) => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                      accessibilityState={{ selected: pendingIcon === item.symbol }}
                      onPress={() => setPendingIcon(item.symbol)}
                      style={styles.iconCell}
                    >
                      <View style={[styles.iconTile, pendingIcon === item.symbol && styles.iconSelected]}>
                        <SymbolView name={item.symbol as ComponentProps<typeof SymbolView>['name']} size={22} tintColor="#6654e8" style={styles.symbol} />
                        <Text numberOfLines={2} style={styles.iconLabel}>{item.label}</Text>
                      </View>
                    </Pressable>
                  )}
                />
              )}
            </View>
          )}
          {message && page !== 'more' ? <Text accessibilityRole="alert" style={styles.danger}>{message}</Text> : null}
          {__DEV__ && page === 'more' && (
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
              {isTestDatabase && scenarios.map((scenario) => (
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
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  headerAction: { position: 'absolute', left: 0, minHeight: 44, justifyContent: 'center', zIndex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: '#22205c' },
  section: { gap: 12, marginTop: 12 },
  heading: { fontSize: 17, fontWeight: '600', color: '#22205c' },
  detail: { color: '#66667a', fontSize: 14 },
  row: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 1, borderColor: '#e0dfeb' },
  action: { color: '#4d3aaa', fontSize: 16, fontWeight: '600' },
  danger: { color: '#a01830', fontSize: 16, fontWeight: '600' },
  input: { minHeight: 44, borderWidth: 1, borderColor: '#e0dfeb', borderRadius: 8, paddingHorizontal: 12, color: '#22205c' },
  colors: { flexDirection: 'row', gap: 6 },
  swatch: { flex: 1, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#d9dcef' },
  disabledText: { opacity: 0.4 },
  nameField: { backgroundColor: '#f6f7fc', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  fieldLabel: { color: '#66667a', fontSize: 12 },
  nameInput: { color: '#22205c', minHeight: 32, fontSize: 15 },
  fieldHeading: { color: '#22205c', fontSize: 13, fontWeight: '600' },
  preview: { alignSelf: 'flex-start', borderRadius: 20, minHeight: 40, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  previewText: { color: '#22205c', fontSize: 14 },
  iconField: { backgroundColor: '#f6f7fc', borderRadius: 10, paddingHorizontal: 14, minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  saveButton: { minHeight: 48, borderRadius: 10, backgroundColor: '#6654e8', alignItems: 'center', justifyContent: 'center' },
  saveDisabled: { backgroundColor: '#d9dcef' },
  saveText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  picker: { flex: 1, gap: 12, marginTop: 12 },
  iconList: { paddingBottom: 24 },
  iconCell: { flex: 1, maxWidth: '33.333%', padding: 4 },
  iconTile: { minHeight: 70, backgroundColor: '#f6f7fc', borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 4 },
  iconSelected: { backgroundColor: '#e9e5ff', borderWidth: 1, borderColor: '#6654e8' },
  iconLabel: { color: '#22205c', fontSize: 11 },
  symbol: { width: 24, height: 24 },
});
