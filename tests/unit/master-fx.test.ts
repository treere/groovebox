import { describe, expect, it } from 'vitest';
import { DEFAULT_MASTER_FX, parseMasterFx, serializeMasterFx } from '../../src/master-fx';

describe('master fx module', () => {
  it('defaults on missing/invalid data', () => {
    expect(parseMasterFx(null)).toEqual(DEFAULT_MASTER_FX);
    expect(parseMasterFx('bad')).toEqual(DEFAULT_MASTER_FX);
  });

  it('clamps and round-trips values', () => {
    const parsed = parseMasterFx('{"eqLow":99,"eqMid":-99,"eqHigh":3,"sidechain":2}');
    expect(parsed).toEqual({ eqLow: 12, eqMid: -12, eqHigh: 3, sidechain: 1 });
    expect(parseMasterFx(serializeMasterFx(parsed))).toEqual(parsed);
  });
});
