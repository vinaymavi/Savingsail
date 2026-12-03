import { dateInMonth, fixtureTags, type TestScenario } from './shared';

export function multipleMonthsScenario(): TestScenario {
  return {
    name: 'Multiple months',
    tags: fixtureTags,
    expenses: [
      {
        amount: '120.00',
        date: dateInMonth(0, 1),
        description: 'Lunch',
        tagIds: ['test-food'],
      },
      {
        amount: '240.25',
        date: dateInMonth(-1, 5),
        description: 'Train fare',
        tagIds: ['test-travel'],
      },
      {
        amount: '725.00',
        date: dateInMonth(-13, 10),
        description: 'Dinner',
        tagIds: ['test-food'],
      },
    ],
  };
}
