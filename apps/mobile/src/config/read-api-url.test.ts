import { readApiUrl } from './read-api-url';

describe('readApiUrl', () => {
  it.each([
    ['http://localhost:3000', 'http://localhost:3000'],
    [' http://192.168.1.20:3000/ ', 'http://192.168.1.20:3000'],
    ['https://api.example.com//', 'https://api.example.com'],
  ])('%p → %p', (value, expected) => {
    expect(readApiUrl(value)).toBe(expected);
  });

  it.each([[undefined], [''], ['localhost:3000'], ['ftp://server']])(
    'refuses %p with instructions',
    (value) => {
      expect(() => readApiUrl(value)).toThrow('EXPO_PUBLIC_API_URL must be set');
    },
  );
});
