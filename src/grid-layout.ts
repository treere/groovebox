export interface GridLayoutOptions {
  steps: number;
  compact: boolean;
  isDrum: boolean;
}

export function stepLabel(step: number): string {
  return String(step + 1);
}

export function applyGridLayout(grid: HTMLElement, options: GridLayoutOptions): void {
  if (options.isDrum && options.compact) {
    grid.classList.add('compact');
    grid.style.gridTemplateColumns = 'repeat(8, minmax(0, 1fr))';
    grid.style.minWidth = '0';
    return;
  }
  grid.classList.remove('compact');
  grid.style.gridTemplateColumns = `84px repeat(${options.steps}, minmax(34px, 1fr))`;
  grid.style.minWidth = `${84 + options.steps * 39}px`;
}

export function appendStepHeader(grid: HTMLElement, options: GridLayoutOptions): void {
  if (options.isDrum && options.compact) {
    for (let step = 0; step < Math.min(8, options.steps); step++) {
      const number = document.createElement('div');
      number.className = 'step-number';
      number.textContent = stepLabel(step);
      grid.append(number);
    }
    return;
  }
  const corner = document.createElement('div');
  corner.className = 'corner';
  grid.append(corner);
  for (let step = 0; step < options.steps; step++) {
    const number = document.createElement('div');
    number.className = 'step-number';
    number.textContent = stepLabel(step);
    grid.append(number);
  }
}

export function noteLengthText(length: number): string {
  return length === 0.5 ? '½ step' : length === 1 ? '1 step' : `${length} steps`;
}
