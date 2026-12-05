import { currentMonthScenario } from './currentMonth';
import { multipleMonthsScenario } from './multipleMonths';
import { fiftyEntriesScenario } from './fiftyEntries';
import { hundredEntriesScenario } from './hundredEntries';
import { threeHundredEntriesScenario } from './threeHundredEntries';
import { thousandEntriesScenario } from './thousandEntries';
import { normalYearScenario } from './normalYear';
import { heavyYearScenario } from './heavyYear';
import type { TestScenario } from './shared';

export function testScenarios(): TestScenario[] {
  return [
    currentMonthScenario(),
    multipleMonthsScenario(),
    fiftyEntriesScenario(),
    hundredEntriesScenario(),
    threeHundredEntriesScenario(),
    thousandEntriesScenario(),
    normalYearScenario(),
    heavyYearScenario(),
  ];
}

export type { TestScenario } from './shared';
