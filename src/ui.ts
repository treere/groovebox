export function makeParamPanel(titleText: string): {
  panel: HTMLDivElement;
  grid: HTMLDivElement;
} {
  const panel = document.createElement('div');
  panel.className = 'param-panel';
  const title = document.createElement('div');
  title.className = 'param-title';
  title.textContent = titleText;
  const grid = document.createElement('div');
  grid.className = 'param-grid';
  panel.append(title, grid);
  return { panel, grid };
}
