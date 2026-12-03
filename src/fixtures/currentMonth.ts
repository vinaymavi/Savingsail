import { largeScenario, type TestScenario } from './shared';

export function currentMonthScenario(): TestScenario {
  return largeScenario('Current month', 15);
}
