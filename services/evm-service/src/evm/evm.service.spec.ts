import { WORKED_EXAMPLE_ACTIVITIES } from '../../test/fixtures/worked-example.fixture';
import { UnavailableReason } from './domain/evm.constants';
import { roundForResponse } from './evaluation-response.mapper';
import { EvmService } from './evm.service';

describe('EvmService', () => {
  const evmService = new EvmService();

  it('rounds the worked example project indicators to 2 decimals in the response', () => {
    const { project } = evmService.evaluate(WORKED_EXAMPLE_ACTIVITIES);

    expect(project.costPerformanceIndex.value).toBe(0.98);
    expect(project.schedulePerformanceIndex.value).toBe(0.95);
    expect(project.estimateAtCompletion.value).toBe(40952.38);
    expect(project.varianceAtCompletion.value).toBe(-952.38);
  });

  it('rounds activity indicators too (Testing: EAC 8,333.33, VAC 1,666.67)', () => {
    const testing = evmService.evaluate(WORKED_EXAMPLE_ACTIVITIES).activities[2];

    expect(testing.estimateAtCompletion.value).toBe(8333.33);
    expect(testing.varianceAtCompletion.value).toBe(1666.67);
  });

  it('keeps unavailable indicators as null with their reason', () => {
    const { project } = evmService.evaluate([]);

    expect(project.costPerformanceIndex).toEqual({
      value: null,
      unavailableReason: UnavailableReason.NoActivities,
    });
  });
});

describe('roundForResponse', () => {
  it.each([
    [0.976744, 0.98],
    [1.005, 1.01],
    [-952.380952, -952.38],
    [8000, 8000],
  ])('rounds %d to %d', (value, expected) => {
    expect(roundForResponse(value)).toBe(expected);
  });
});
