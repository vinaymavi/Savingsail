import type { ExpenseInput, Tag } from '../database';

export type TestScenario = {
  name: string;
  tags: Tag[];
  expenses: ExpenseInput[];
};

export const fixtureTags: Tag[] = [
  { id: 'test-food', name: 'Food' },
  { id: 'test-travel', name: 'Travel' },
];

export function dateInMonth(offset: number, day: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() + offset, day);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function largeScenario(name: string, count: number): TestScenario {
  const descriptions = ['Coffee', 'Groceries', 'Bus fare', 'Lunch', 'Train fare'];
  const expenses = Array.from({ length: count }, (_, index) => ({
    amount: `${20 + (index * 37) % 980}.${String((index * 25) % 100).padStart(2, '0')}`,
    date: dateInMonth(-Math.floor(index / 30), (index % 28) + 1),
    description: descriptions[index % descriptions.length],
    tagIds: [index % 5 === 2 || index % 5 === 4 ? 'test-travel' : 'test-food'],
  }));

  return { name, tags: fixtureTags, expenses };
}
