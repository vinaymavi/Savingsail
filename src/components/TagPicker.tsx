import { useState } from 'react';
import { Host, Icon as NativeIcon } from '@expo/ui';
import { Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Tag } from '../database';
import { tagAppearance } from '../expenseIcons';
import BottomSheet from './BottomSheet';

type Props = {
  tags: Tag[];
  selectedIds: string[];
  onCancel(): void;
  onApply(ids: string[]): void;
};

export function TagChip({ tag }: { tag: Tag }) {
  const appearance = tagAppearance(tag);
  return (
    <View style={[styles.chip, { backgroundColor: appearance.background }]}>
      {Platform.OS === 'ios' && (
        <Host style={styles.chipIcon}>
          <NativeIcon name={appearance.icon} size={18} color={appearance.color} style={styles.chipIcon} />
        </Host>
      )}
      <Text style={[styles.chipText, { color: appearance.color }]}>{tag.name}</Text>
    </View>
  );
}

export function SelectedTagChips({ tags }: { tags: Tag[] }) {
  return (
    <View style={styles.chipRow}>
      {tags.slice(0, 3).map((tag) => <TagChip key={tag.id} tag={tag} />)}
      {tags.length > 3 && (
        <View style={styles.overflowChip}>
          <Text style={styles.overflowText}>+{tags.length - 3}</Text>
        </View>
      )}
    </View>
  );
}

export default function TagPicker({ tags, selectedIds, onCancel, onApply }: Props) {
  const [pendingIds, setPendingIds] = useState(() => [...selectedIds]);
  const [search, setSearch] = useState('');
  const matchingTags = tags.filter((tag) =>
    tag.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );

  function cancel() {
    Keyboard.dismiss();
    onCancel();
  }

  function apply() {
    Keyboard.dismiss();
    onApply(pendingIds);
  }

  return (
    <BottomSheet visible inline initialHeightRatio={0.5} closeLabel="Close tag selection" onClose={cancel}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" style={styles.headerAction} onPress={cancel}>
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
        <Text style={styles.title}>Select tags</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`Done, ${pendingIds.length} tags selected`} onPress={apply} style={[styles.headerAction, styles.done]}>
          <Text style={styles.link}>Done ({pendingIds.length})</Text>
        </Pressable>
      </View>
      {tags.length > 8 && (
        <TextInput accessibilityLabel="Search tags" placeholder="Search tags" placeholderTextColor="#66667a" value={search} onChangeText={setSearch} autoCorrect={false} style={styles.search} />
      )}
      <ScrollView style={styles.list} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
        {tags.length === 0 && <Text style={styles.hint}>No tags available.</Text>}
        {tags.length > 0 && matchingTags.length === 0 && <Text style={styles.hint}>No matching tags.</Text>}
        {matchingTags.map((tag) => {
          const selected = pendingIds.includes(tag.id);
          const appearance = tagAppearance(tag);
          return (
            <Pressable key={tag.id} accessibilityRole="checkbox" accessibilityState={{ checked: selected }} accessibilityLabel={tag.name} style={styles.option} onPress={() => setPendingIds((previous) => selected ? previous.filter((id) => id !== tag.id) : [...previous, tag.id])}>
              <View style={[styles.optionIcon, { backgroundColor: appearance.background }]}>
                {Platform.OS === 'ios' && <Host style={styles.iconHost}><NativeIcon name={appearance.icon} size={16} color={appearance.color} style={styles.iconHost} /></Host>}
              </View>
              <Text style={styles.optionName}>{tag.name}</Text>
              <View accessibilityElementsHidden importantForAccessibility="no" style={[styles.checkbox, selected && styles.checked]}>
                {selected && <Svg width={20} height={20} viewBox="0 0 20 20"><Path d="M4 10.5l4 4L16 5.5" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  headerAction: { minWidth: 80 },
  done: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center', color: '#22205c', fontWeight: '600', fontSize: 20 },
  link: { color: '#6654e8', fontWeight: '600' },
  search: { borderColor: '#deddeb', borderWidth: 1, borderRadius: 12, backgroundColor: '#f6f7fc', padding: 14, color: '#22205c', fontSize: 16, marginBottom: 12 },
  list: { flex: 1 },
  hint: { color: '#66667a', marginVertical: 8 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, marginBottom: 6, borderRadius: 10, backgroundColor: '#f0f2fa' },
  optionIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  iconHost: { width: 20, height: 20 },
  optionName: { flex: 1, color: '#22205c', fontSize: 15 },
  checkbox: { width: 28, height: 28, borderWidth: 1, borderColor: '#66667a', borderRadius: 6, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  checked: { borderColor: '#6654e8', backgroundColor: '#6654e8' },
  chip: { minHeight: 36, borderRadius: 18, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
  chipIcon: { width: 20, height: 20 },
  chipText: { fontSize: 14 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  overflowChip: { minWidth: 36, minHeight: 36, paddingHorizontal: 5, borderRadius: 18, backgroundColor: '#e9e7ff', alignItems: 'center', justifyContent: 'center' },
  overflowText: { color: '#4d3aaa', fontSize: 11, fontWeight: '600' },
});
