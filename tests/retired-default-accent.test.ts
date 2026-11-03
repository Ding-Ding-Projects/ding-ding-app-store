import { describe, expect, it } from 'vitest';
import { DEFAULT_USER_SETTINGS, migrateRetiredDefaultAccent } from '../src/shared/contracts';

describe('retired default accent migration', () => {
  it('moves the retired purple default to the current tram green default', () => {
    expect(migrateRetiredDefaultAccent('#6750A4')).toBe(DEFAULT_USER_SETTINGS.accent);
    expect(migrateRetiredDefaultAccent('#6750a4')).toBe(DEFAULT_USER_SETTINGS.accent);
  });

  it('keeps every deliberately chosen accent, including near matches', () => {
    expect(migrateRetiredDefaultAccent('#6750A5')).toBe('#6750A5');
    expect(migrateRetiredDefaultAccent('#6750A4CC')).toBe('#6750A4CC');
    expect(migrateRetiredDefaultAccent('#B3261E')).toBe('#B3261E');
  });
});
