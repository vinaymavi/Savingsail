import { largeScenario, type TestScenario } from './shared';

export function threeHundredEntriesScenario(): TestScenario {
  return largeScenario('300 entries', 300);
}
