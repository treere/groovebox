import { describe, expect, it } from 'vitest';
import { applyGridLayout, noteLengthText, stepLabel } from '../../src/grid-layout';

describe('grid layout helpers', () => {
  it('labels steps and note lengths', () => {
    expect(stepLabel(0)).toBe('1');
    expect(noteLengthText(0.5)).toBe('½ step');
    expect(noteLengthText(1)).toBe('1 step');
    expect(noteLengthText(4)).toBe('4 steps');
  });

  it('applies compact and wide layouts', () => {
    const classes = new Set<string>();
    const grid = {
      classList: {
        add: (name: string) => classes.add(name),
        remove: (name: string) => classes.delete(name),
      },
      style: { gridTemplateColumns: '', minWidth: '' },
    } as unknown as HTMLElement;
    applyGridLayout(grid, { steps: 16, compact: true, isDrum: true });
    expect(classes.has('compact')).toBe(true);
    expect(grid.style.gridTemplateColumns).toBe('repeat(8, minmax(0, 1fr))');
    applyGridLayout(grid, { steps: 12, compact: false, isDrum: false });
    expect(classes.has('compact')).toBe(false);
    expect(grid.style.minWidth).toBe(`${84 + 12 * 39}px`);
  });
});
