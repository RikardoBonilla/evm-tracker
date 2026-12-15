import { Activity, ActivityIndicators } from '../api/api.types';
import { ACTIVITY_COLUMNS } from './activity-columns';
import { ActivityRow } from './activity-rows';

const indicator = (value: number) => ({ value, unavailableReason: null });

/** Development, from the worked example: behind schedule and over budget. */
const DEVELOPMENT: ActivityRow = {
  activity: {
    id: 'a2',
    name: 'Development',
    budgetAtCompletion: 20000,
    plannedProgressPercent: 50,
    actualProgressPercent: 40,
    actualCost: 10000,
  } as Activity,
  indicators: {
    activityId: 'a2',
    name: 'Development',
    budgetAtCompletion: 20000,
    plannedValue: 10000,
    earnedValue: 8000,
    actualCost: 10000,
    costVariance: -2000,
    scheduleVariance: -2000,
    costPerformanceIndex: indicator(0.8),
    schedulePerformanceIndex: indicator(0.8),
    estimateAtCompletion: indicator(25000),
    varianceAtCompletion: indicator(-5000),
    costStatus: 'OVER_BUDGET',
    scheduleStatus: 'BEHIND_SCHEDULE',
  } as ActivityIndicators,
};

const cells = (row: ActivityRow) =>
  ACTIVITY_COLUMNS.map(({ title, cell }) => [title, cell(row).text, cell(row).tone]);

describe('ACTIVITY_COLUMNS', () => {
  it('shows the 5 inputs, then the indicators, colored by meaning', () => {
    expect(cells(DEVELOPMENT)).toEqual([
      ['Activity', 'Development', undefined],
      ['BAC', '20,000', undefined],
      ['Planned %', '50%', undefined],
      ['Actual %', '40%', undefined],
      ['AC', '10,000', undefined],
      ['PV', '10,000', undefined],
      ['EV', '8,000', undefined],
      ['CV', '-2,000', 'bad'],
      ['SV', '-2,000', 'bad'],
      ['CPI', '0.80', 'bad'],
      ['SPI', '0.80', 'bad'],
      ['EAC', '25,000', undefined],
      ['VAC', '-5,000', 'bad'],
    ]);
  });

  it('without indicators, the inputs still show and the calculated columns are grey dashes', () => {
    const [name, bac, , , , ...calculated] = cells({ activity: DEVELOPMENT.activity });

    expect([name[1], bac[1]]).toEqual(['Development', '20,000']);
    expect(calculated).toHaveLength(8);
    calculated.forEach(([, text, tone]) => expect([text, tone]).toEqual(['—', 'unavailable']));
  });

  it('only the activity name column is marked as the name', () => {
    expect(ACTIVITY_COLUMNS.filter((column) => column.isName).map((c) => c.title)).toEqual([
      'Activity',
    ]);
  });
});
