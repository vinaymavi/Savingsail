import { largeScenario, type TestScenario } from './shared';

export function fiftyEntriesScenario(): TestScenario {
  return largeScenario('50 entries', 50);
}
