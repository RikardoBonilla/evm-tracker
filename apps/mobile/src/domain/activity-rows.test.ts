import { Activity, ActivityIndicators } from '../api/api.types';
import { toActivityRows } from './activity-rows';

const activity = (id: string, name: string) => ({ id, name }) as Activity;
const indicators = (activityId: string, earnedValue: number) =>
  ({ activityId, earnedValue }) as ActivityIndicators;

describe('toActivityRows', () => {
  it('matches each activity with its indicators by id, keeping the activities order', () => {
    const rows = toActivityRows(
      [activity('a1', 'Design'), activity('a2', 'Design')],
      [indicators('a2', 8000), indicators('a1', 10000)],
    );

    expect(rows.map((row) => [row.activity.id, row.indicators?.earnedValue])).toEqual([
      ['a1', 10000],
      ['a2', 8000],
    ]);
  });

  it('keeps every activity when the indicators are not available', () => {
    const rows = toActivityRows([activity('a1', 'Design')]);

    expect(rows).toEqual([{ activity: activity('a1', 'Design'), indicators: undefined }]);
  });
});
