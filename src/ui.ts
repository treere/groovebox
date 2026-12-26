export function makeParamPanel(titleText: string): {
  panel: HTMLDivElement;
  grid: HTMLDivElement;
} {
  const panel = document.createElement('div');
  panel.className = 'param-panel';
  const title = document.createElement('button');
  title.type = 'button';
  title.className = 'param-title';
  title.textContent = titleText;
  title.setAttribute('aria-expanded', 'true');
  const grid = document.createElement('div');
  grid.className = 'param-grid';
  title.addEventListener('click', () => {
    const collapsed = panel.classList.toggle('collapsed');
    title.setAttribute('aria-expanded', String(!collapsed));
  });
  panel.append(title, grid);
  return { panel, grid };
}
