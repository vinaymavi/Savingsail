import type { Expense } from './database';

export type TagTotal = {
  id: string | null;
  name: string;
  amount: bigint;
};

export function amountInMinorUnits(amount: string): bigint {
  const [whole, fraction = ''] = amount.split('.');
  if (!/^\d+$/.test(whole) || !/^\d{0,2}$/.test(fraction)) {
    throw new Error('Invalid saved amount');
  }
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function monthRange(endMonth: Date, count: number) {
  const start = new Date(endMonth.getFullYear(), endMonth.getMonth() - count + 1, 1);
  const end = new Date(endMonth.getFullYear(), endMonth.getMonth() + 1, 1);
  const key = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`;
  return { start: key(start), end: key(end) };
}

export function summarizeExpenses(expenses: Expense[]) {
  const tags = new Map<string | null, TagTotal>();
  let total = 0n;
  for (const expense of expenses) {
    const amount = amountInMinorUnits(expense.amount);
    total += amount;
    const associatedTags = expense.tags.length
      ? expense.tags
      : [{ id: null, name: 'Untagged' }];
    for (const tag of associatedTags) {
      const previous = tags.get(tag.id);
      tags.set(tag.id, {
        id: tag.id,
        name: tag.name,
        amount: (previous?.amount ?? 0n) + amount,
      });
    }
  }
  return {
    total,
    count: expenses.length,
    tags: [...tags.values()].sort((a, b) => a.amount === b.amount ? a.name.localeCompare(b.name) : a.amount > b.amount ? -1 : 1),
  };
}
