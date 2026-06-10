import { STATE_NAMES, zipToState } from './zip-to-state.js';

describe('zipToState', () => {
  it('returns state code for a valid zip', () => {
    expect(zipToState('94102')).toBe('CA');
  });

  it('returns state code for a Texas zip', () => {
    expect(zipToState('78701')).toBe('TX');
  });

  it('returns null for an unknown zip', () => {
    expect(zipToState('00000')).toBeNull();
  });
});

describe('STATE_NAMES', () => {
  it('maps CA to California', () => {
    expect(STATE_NAMES['CA']).toBe('California');
  });

  it('maps TX to Texas', () => {
    expect(STATE_NAMES['TX']).toBe('Texas');
  });
});
