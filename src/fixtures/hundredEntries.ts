import { largeScenario, type TestScenario } from './shared';

export function hundredEntriesScenario(): TestScenario {
  return largeScenario('100 entries', 100);
}
