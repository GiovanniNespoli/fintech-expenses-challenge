import { containsText } from './search-filter.js';

describe('containsText', () => {
  it('searches without case sensitivity', () => {
    expect(containsText('Mercado')).toEqual({
      contains: 'Mercado',
      mode: 'insensitive',
    });
  });

  it('escapes the LIKE wildcards, so they match literally', () => {
    expect(containsText('50%_a\\b').contains).toBe('50\\%\\_a\\\\b');
  });
});
