import { dateInMonth, type TestScenario } from './shared';

const categories = [
  'Groceries', 'Coffee', 'Dining', 'Travel', 'Transport',
  'Fuel', 'Utilities', 'Rent', 'Healthcare', 'Education',
  'Shopping', 'Entertainment', 'Family', 'Work', 'Fitness',
  'Subscriptions', 'Gifts', 'Pets', 'Home', 'Insurance',
];

export function thousandEntriesScenario(): TestScenario {
  const tags = categories.map((name, index) => ({
    id: `test-category-${index + 1}`,
    name,
  }));

  const expenses = Array.from({ length: 1000 }, (_, index) => {
    const categoryIndex = index % tags.length;
    const tagCount = 2 + (Math.floor(index / tags.length) % 4);
    const tagIds = Array.from(
      { length: tagCount },
      (_, tagIndex) => tags[(categoryIndex + tagIndex) % tags.length].id,
    );
    const amountInMinorUnits = 500 + ((index * 7919) % 500000);

    return {
      amount: `${Math.floor(amountInMinorUnits / 100)}.${String(amountInMinorUnits % 100).padStart(2, '0')}`,
      date: dateInMonth(-(index % 3), (Math.floor(index / 3) % 28) + 1),
      description: `${categories[categoryIndex]} expense`,
      tagIds,
    };
  });

  return { name: '1,000 entries · 3 months', tags, expenses };
}
