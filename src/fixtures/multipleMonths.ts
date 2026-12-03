import { dateInMonth, largeScenario, type TestScenario } from './shared';

export function multipleMonthsScenario(): TestScenario {
  const scenario = largeScenario('Multiple months', 15);
  scenario.expenses.push(
    {
      amount: '240.25',
      date: dateInMonth(-1, 5),
      description: 'Train fare',
      tagIds: ['test-travel', 'test-work'],
    },
    {
      amount: '725.00',
      date: dateInMonth(-13, 10),
      description: 'Dinner',
      tagIds: ['test-food', 'test-family', 'test-essential'],
    },
  );
  return scenario;
}
