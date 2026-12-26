import { describe, expect, it } from 'vitest';
import { createZip } from '../../src/zip';

describe('zip writer', () => {
  it('creates a store-only zip with local, central and EOCD records', () => {
    const zip = createZip([
      { name: 'a.txt', data: new TextEncoder().encode('hello') },
      { name: 'b.bin', data: new Uint8Array([1, 2, 3]) },
    ]);
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(new TextDecoder().decode(zip.slice(30, 35))).toBe('a.txt');
    expect(view.getUint32(zip.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(zip.length - 12, true)).toBe(2);
  });
});
