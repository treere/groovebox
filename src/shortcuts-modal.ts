const SHORTCUTS: [string, string][] = [
  ['Space', 'Play / stop'],
  ['1 – 8', 'Trigger drum voices'],
  ['Ctrl/Cmd + Z', 'Undo'],
  ['Ctrl/Cmd + Shift + Z / Y', 'Redo'],
  ['Arrow keys', 'Move focus in the grids'],
  ['Home / End', 'First / last step'],
  ['?', 'Toggle this help'],
  ['Esc', 'Close this help'],
];

export interface ShortcutsModalController {
  toggle(): void;
  close(): void;
  isOpen(): boolean;
}

export function createShortcutsModal(onReplayTour: () => void): ShortcutsModalController {
  const overlay = document.createElement('div');
  overlay.className = 'shortcuts-overlay';
  overlay.hidden = true;
  const card = document.createElement('div');
  card.className = 'shortcuts-card';
  const title = document.createElement('h2');
  title.textContent = 'Keyboard shortcuts';
  const list = document.createElement('ul');
  for (const [key, action] of SHORTCUTS) {
    const item = document.createElement('li');
    const keyLabel = document.createElement('kbd');
    keyLabel.textContent = key;
    const actionLabel = document.createElement('span');
    actionLabel.textContent = action;
    item.append(keyLabel, actionLabel);
    list.append(item);
  }
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'preset shortcuts-close';
  closeButton.textContent = 'Close';
  closeButton.addEventListener('click', () => {
    overlay.hidden = true;
  });
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'preset shortcuts-replay';
  replay.textContent = 'Replay tour';
  replay.addEventListener('click', () => {
    overlay.hidden = true;
    onReplayTour();
  });
  const actions = document.createElement('div');
  actions.className = 'shortcuts-actions';
  actions.append(replay, closeButton);
  card.append(title, list, actions);
  overlay.append(card);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      overlay.hidden = true;
    }
  });
  document.body.append(overlay);
  return {
    toggle() {
      overlay.hidden = !overlay.hidden;
    },
    close() {
      overlay.hidden = true;
    },
    isOpen() {
      return !overlay.hidden;
    },
  };
}
