export const TOUR_STORAGE_KEY = 'groovebox/tour-done';

const TOUR_STEPS = [
  {
    selector: '.grid',
    title: 'Crea il tuo beat',
    text: 'Tocca gli step della griglia per attivare kick, snare e hat. Trascina per riempire più step di seguito.',
  },
  {
    selector: '.play',
    title: 'Ascolta il loop',
    text: 'Premi Play (o la barra spaziatrice) per partire. Regola BPM, swing e volume dalla toolbar.',
  },
  {
    selector: 'select[aria-label="Demo song"]',
    title: 'Carica una canzone demo',
    text: 'Scegli un esempio dalla lista Examples per aprire un arrangiamento completo e modificarlo.',
  },
] as const;

export interface TourController {
  start(): void;
  finish(): void;
  isOpen(): boolean;
}

export function createTour(): TourController {
  const overlay = document.createElement('div');
  overlay.className = 'tour-overlay';
  overlay.hidden = true;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'tour-title');
  const ring = document.createElement('div');
  ring.className = 'tour-ring';
  const card = document.createElement('div');
  card.className = 'tour-card';
  const progress = document.createElement('p');
  progress.className = 'tour-progress';
  const title = document.createElement('h2');
  title.id = 'tour-title';
  const text = document.createElement('p');
  text.className = 'tour-text';
  const actions = document.createElement('div');
  actions.className = 'tour-actions';
  const skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'preset tour-skip';
  skip.textContent = 'Skip tour';
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'preset tour-next';
  next.textContent = 'Next';
  actions.append(skip, next);
  card.append(progress, title, text, actions);
  overlay.append(ring, card);
  document.body.append(overlay);
  let index = 0;

  function positionRing(): void {
    const step = TOUR_STEPS[index];
    const target = step ? document.querySelector(step.selector) : null;
    if (!target) {
      ring.hidden = true;
      return;
    }
    const rect = target.getBoundingClientRect();
    ring.hidden = false;
    ring.style.left = `${Math.max(4, rect.left - 6)}px`;
    ring.style.top = `${Math.max(4, rect.top - 6)}px`;
    ring.style.width = `${Math.max(0, rect.width + 12)}px`;
    ring.style.height = `${Math.max(0, rect.height + 12)}px`;
  }

  function finish(): void {
    overlay.hidden = true;
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
  }

  function showStep(stepIndex: number): void {
    index = stepIndex;
    const step = TOUR_STEPS[stepIndex];
    if (!step) {
      finish();
      return;
    }
    overlay.hidden = false;
    progress.textContent = `${stepIndex + 1} / ${TOUR_STEPS.length}`;
    title.textContent = step.title;
    text.textContent = step.text;
    next.textContent = stepIndex === TOUR_STEPS.length - 1 ? 'Done' : 'Next';
    const target = document.querySelector(step.selector);
    target?.scrollIntoView({ block: 'center', behavior: 'auto' });
    window.requestAnimationFrame(positionRing);
    next.focus();
  }

  function start(): void {
    showStep(0);
  }

  next.addEventListener('click', () => {
    if (index >= TOUR_STEPS.length - 1) {
      finish();
    } else {
      showStep(index + 1);
    }
  });
  skip.addEventListener('click', finish);
  window.addEventListener('resize', () => {
    if (!overlay.hidden) {
      positionRing();
    }
  });
  window.addEventListener(
    'scroll',
    () => {
      if (!overlay.hidden) {
        positionRing();
      }
    },
    true,
  );

  return { start, finish, isOpen: () => !overlay.hidden };
}
