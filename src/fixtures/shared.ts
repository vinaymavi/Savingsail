import type { ExpenseInput, Tag } from '../database';

export type TestScenario = {
  name: string;
  tags: Tag[];
  expenses: ExpenseInput[];
};

export const fixtureTags: Tag[] = [
  { id: 'test-food', name: 'Food' },
  { id: 'test-travel', name: 'Travel' },
  { id: 'test-family', name: 'Family' },
  { id: 'test-work', name: 'Work' },
  { id: 'test-essential', name: 'Essential' },
];

export function dateInMonth(offset: number, day: number): string {
  const now = new Date();
  const fixtureDay = offset === 0 ? Math.min(day, now.getDate()) : day;
  const date = new Date(now.getFullYear(), now.getMonth() + offset, fixtureDay);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function yearlyScenario(name: string, expensesPerMonth: number): TestScenario {
  const descriptions = ['Coffee', 'Groceries', 'Bus fare', 'Lunch', 'Train fare'];
  const expenses = Array.from({ length: 12 * expensesPerMonth }, (_, index) => {
    const monthOffset = -Math.floor(index / expensesPerMonth);
    const entryInMonth = index % expensesPerMonth;
    const amountInMinorUnits = 500 + ((index * 7919) % 500000);

    return {
      amount: `${Math.floor(amountInMinorUnits / 100)}.${String(amountInMinorUnits % 100).padStart(2, '0')}`,
      date: dateInMonth(monthOffset, (entryInMonth % 28) + 1),
      description: descriptions[index % descriptions.length],
      tagIds: Array.from(
        { length: 2 + (index % 4) },
        (_, tagIndex) => fixtureTags[(index + tagIndex) % fixtureTags.length].id,
      ),
    };
  });

  return { name, tags: fixtureTags, expenses };
}

export function largeScenario(name: string, count: number): TestScenario {
  const today = new Date();
  const descriptions = ['Coffee', 'Groceries', 'Bus fare', 'Lunch', 'Train fare'];
  const expenses = Array.from({ length: count }, (_, index) => {
    let daysAgo = 0;
    if (index >= 5 && index < 10) {
      daysAgo = 1;
    } else if (index >= 10) {
      // On the first two days there are no earlier dates in this month.
      daysAgo = today.getDate() > 2 ? 2 + ((index - 10) % (today.getDate() - 2)) : 0;
    }

    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return {
      amount: `${20 + (index * 37) % 980}.${String((index * 25) % 100).padStart(2, '0')}`,
      date: `${year}-${month}-${day}`,
      description: descriptions[index % descriptions.length],
      tagIds: Array.from(
        { length: 2 + (index % 4) },
        (_, tagIndex) => fixtureTags[(index + tagIndex) % fixtureTags.length].id,
      ),
    };
  });

  return { name, tags: fixtureTags, expenses };
}
