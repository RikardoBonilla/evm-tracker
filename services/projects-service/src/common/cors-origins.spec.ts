import { parseCorsOrigins } from './cors-origins';

describe('parseCorsOrigins', () => {
  it('splits a comma-separated list and trims each origin', () => {
    expect(parseCorsOrigins(' http://localhost:8081 , http://192.168.1.20:8081')).toEqual([
      'http://localhost:8081',
      'http://192.168.1.20:8081',
    ]);
  });

  it.each([[undefined], [''], [' , ']])('allows no origin when the value is %p', (value) => {
    expect(parseCorsOrigins(value)).toEqual([]);
  });
});
