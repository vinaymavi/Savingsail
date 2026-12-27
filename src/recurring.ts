import type { SQLiteDatabase } from 'expo-sqlite';
import { validateExpense, type Tag } from './database';

export type Frequency = 'weekly' | '2weeks' | '3weeks' | 'monthly' | '2months' | '3months' | '6months' | 'yearly';

export const frequencies: { value: Frequency; label: string }[] = [
  { value: 'weekly', label: 'Every week' },
  { value: '2weeks', label: 'Every 2 weeks' },
  { value: '3weeks', label: 'Every 3 weeks' },
  { value: 'monthly', label: 'Every month' },
  { value: '2months', label: 'Every 2 months' },
  { value: '3months', label: 'Every 3 months' },
  { value: '6months', label: 'Every 6 months' },
  { value: 'yearly', label: 'Every 12 months' },
];

export type RecurringInput = {
  amount: string;
  description: string;
  frequency: Frequency;
  tagIds: string[];
};

export type RecurringRule = RecurringInput & {
  id: number;
  active: boolean;
  nextDate: string;
};

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateValue(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

function dateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function nextBoundary(today: string, frequency: Frequency): string {
  const date = dateValue(today);
  if (frequency === 'weekly' || frequency === '2weeks' || frequency === '3weeks') {
    const days = (8 - date.getUTCDay()) % 7 || 7;
    date.setUTCDate(date.getUTCDate() + days);
  } else {
    date.setUTCMonth(date.getUTCMonth() + 1, 1);
  }
  return dateString(date);
}

export function advanceOccurrence(value: string, frequency: Frequency): string {
  const date = dateValue(value);
  const intervals: Record<Frequency, number> = {
    weekly: 1, '2weeks': 2, '3weeks': 3,
    monthly: 1, '2months': 2, '3months': 3, '6months': 6, yearly: 12,
  };
  if (frequency === 'weekly' || frequency === '2weeks' || frequency === '3weeks') {
    date.setUTCDate(date.getUTCDate() + 7 * intervals[frequency]);
  } else {
    date.setUTCMonth(date.getUTCMonth() + intervals[frequency], 1);
  }
  return dateString(date);
}

async function processInTransaction(db: SQLiteDatabase, today: string): Promise<number> {
  const rules = await db.getAllAsync<{ id: number; amount: string; description: string | null; frequency: Frequency; next_date: string }>(
    'SELECT id, CAST(amount AS TEXT) AS amount, description, frequency, next_date FROM recurring_rules WHERE active = 1 AND next_date <= ?', today,
  );
  let created = 0;
  for (const rule of rules) {
    let date = rule.next_date;
    while (date <= today) {
      const occurrence = await db.runAsync(
        'INSERT OR IGNORE INTO recurring_occurrences (rule_id, occurrence_date) VALUES (?, ?)', rule.id, date,
      );
      if (occurrence.changes) {
        const expense = await db.runAsync(
          'INSERT INTO expenses (amount, date, description) VALUES (CAST(? AS INTEGER), ?, ?)', rule.amount, date, rule.description,
        );
        await db.runAsync(
          'INSERT INTO expense_tags (expense_id, tag_id) SELECT ?, tag_id FROM recurring_tags WHERE rule_id = ?', expense.lastInsertRowId, rule.id,
        );
        await db.runAsync(
          'UPDATE recurring_occurrences SET expense_id = ? WHERE rule_id = ? AND occurrence_date = ?', expense.lastInsertRowId, rule.id, date,
        );
        created += 1;
      }
      date = advanceOccurrence(date, rule.frequency);
    }
    await db.runAsync('UPDATE recurring_rules SET next_date = ? WHERE id = ?', date, rule.id);
  }
  return created;
}

export async function processRecurring(db: SQLiteDatabase, today = localDate()): Promise<number> {
  let created = 0;
  await db.withExclusiveTransactionAsync(async (transaction) => {
    created = await processInTransaction(transaction, today);
  });
  return created;
}

export async function readRecurring(db: SQLiteDatabase): Promise<RecurringRule[]> {
  const rules = await db.getAllAsync<{ id: number; amount: string; description: string | null; frequency: Frequency; active: number; next_date: string }>(
    'SELECT id, CAST(amount AS TEXT) AS amount, description, frequency, active, next_date FROM recurring_rules ORDER BY id DESC',
  );
  const links = await db.getAllAsync<{ rule_id: number; tag_id: string }>('SELECT rule_id, tag_id FROM recurring_tags');
  return rules.map((rule) => {
    const amount = BigInt(rule.amount);
    return {
      id: rule.id,
      amount: `${amount / BigInt(100)}.${String(amount % BigInt(100)).padStart(2, '0')}`,
      description: rule.description ?? '',
      frequency: rule.frequency,
      active: Boolean(rule.active),
      nextDate: rule.next_date,
      tagIds: links.filter((link) => link.rule_id === rule.id).map((link) => link.tag_id),
    };
  });
}

export async function saveRecurring(db: SQLiteDatabase, input: RecurringInput, id?: number, active?: boolean): Promise<void> {
  const today = localDate();
  const error = validateExpense({ amount: input.amount, date: today, description: input.description });
  if (error) throw new Error(error);
  const [whole, fraction = ''] = input.amount.split('.');
  const amount = (BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, '0'))).toString();
  await db.withExclusiveTransactionAsync(async (transaction) => {
    await processInTransaction(transaction, today);
    let ruleId = id;
    if (ruleId === undefined) {
      const result = await transaction.runAsync(
        'INSERT INTO recurring_rules (amount, description, frequency, next_date) VALUES (CAST(? AS INTEGER), ?, ?, ?)',
        amount, input.description.trim() || null, input.frequency, nextBoundary(today, input.frequency),
      );
      ruleId = result.lastInsertRowId;
    } else {
      const current = await transaction.getFirstAsync<{ frequency: Frequency; active: number }>('SELECT frequency, active FROM recurring_rules WHERE id = ?', ruleId);
      if (!current) throw new Error('Recurring expense no longer exists.');
      const nextActive = active ?? Boolean(current.active);
      const resetSchedule = current.frequency !== input.frequency || (!current.active && nextActive);
      const result = await transaction.runAsync(
        'UPDATE recurring_rules SET amount = CAST(? AS INTEGER), description = ?, next_date = CASE WHEN ? THEN ? ELSE next_date END, frequency = ?, active = ? WHERE id = ?',
        amount, input.description.trim() || null, resetSchedule ? 1 : 0, nextBoundary(today, input.frequency), input.frequency, nextActive ? 1 : 0, ruleId,
      );
      if (!result.changes) throw new Error('Recurring expense no longer exists.');
      await transaction.runAsync('DELETE FROM recurring_tags WHERE rule_id = ?', ruleId);
    }
    for (const tagId of new Set(input.tagIds)) {
      const tag = await transaction.getFirstAsync<Tag>('SELECT id, name FROM tags WHERE id = ?', tagId);
      if (!tag) throw new Error('A selected tag no longer exists.');
      await transaction.runAsync('INSERT INTO recurring_tags (rule_id, tag_id) VALUES (?, ?)', ruleId, tagId);
    }
  });
}

export async function deleteRecurring(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withExclusiveTransactionAsync(async (transaction) => {
    await processInTransaction(transaction, localDate());
    const rule = await transaction.getFirstAsync<{ id: number }>(
      'SELECT id FROM recurring_rules WHERE id = ?', id,
    );
    if (!rule) throw new Error('Recurring expense no longer exists.');
    await transaction.runAsync('DELETE FROM recurring_occurrences WHERE rule_id = ?', id);
    await transaction.runAsync('DELETE FROM recurring_tags WHERE rule_id = ?', id);
    await transaction.runAsync('DELETE FROM recurring_rules WHERE id = ?', id);
  });
}
