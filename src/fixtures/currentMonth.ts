import { dateInMonth, fixtureTags, type TestScenario } from './shared';

export function currentMonthScenario(): TestScenario {
  return {
    name: 'Current month',
    tags: fixtureTags,
    expenses: [
      {
        amount: '180.00',
        date: dateInMonth(0, 1),
        description: 'Coffee',
        tagIds: ['test-food'],
      },
      {
        amount: '450.50',
        date: dateInMonth(0, 2),
        description: 'Groceries',
        tagIds: ['test-food'],
      },
      {
        amount: '85.00',
        date: dateInMonth(0, 3),
        description: 'Bus fare',
        tagIds: ['test-travel'],
      },
    ],
  };
}
