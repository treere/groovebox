import { readFileSync } from 'node:fs';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('groovebox/tour-done', '1');
    } catch {
      // Ignore storage errors.
    }
  });
});

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('loads the app and plays Trap Night from a direct link', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto('/app.html#song=trap-night');
  await expect(page).toHaveTitle('Groovebox');
  await expect(page.locator('h1')).toHaveText('Groovebox');
  await expect(page.locator('.step-count.active')).toHaveText('16');
  await expect(page.locator('input[aria-label="Tempo in BPM"]')).toHaveValue('142');
  await expect(page.locator('.synth-tab[data-line]')).toHaveCount(2);
  await page.locator('.play').click();
  await expect(page.locator('.play')).toHaveText('Stop');
  await page.locator('.play').click();
  expect(errors).toEqual([]);
});

test('pattern slots, chain, velocity and echo persist across reload', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('.slot-button[data-slot="b"]').click();
  await page.locator('.step[data-voice="snare"][data-step="4"]').click();
  await page.locator('.slot-button[data-slot="a"]').click();
  await page.locator('select[aria-label="Velocity brush"]').selectOption('accent');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('input[aria-label="Echo mix"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '40';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('input[aria-label="Song chain"]').fill('AB');
  await page.locator('input[aria-label="Song chain"]').dispatchEvent('change');
  await page.reload();
  await expect(page.locator('.slot-button.active')).toHaveText('A');
  await expect(page.locator('.step[data-voice="kick"][data-step="0"]')).toHaveClass(/accent/);
  await expect(page.locator('input[aria-label="Echo mix"]')).toHaveValue('40');
  await expect(page.locator('input[aria-label="Song chain"]')).toHaveValue('AB');
  await page.locator('.slot-button[data-slot="b"]').click();
  await expect(page.locator('.step[data-voice="snare"][data-step="4"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('keyboard navigation moves focus across the drum grid', async ({ page }) => {
  await page.goto('/app.html');
  const kick0 = page.locator('.step[data-voice="kick"][data-step="0"]');
  await kick0.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.step[data-voice="kick"][data-step="1"]')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.step[data-voice="snare"][data-step="1"]')).toBeFocused();
});

test('exports MIDI and WAV from the Session menu', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('details.session-menu summary').click();
  const [midi] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.export-midi').click(),
  ]);
  expect(midi.suggestedFilename()).toBe('groovebox-loop.mid');
  await page.locator('details.session-menu summary').click();
  const [wav] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.export-wav').click(),
  ]);
  expect(wav.suggestedFilename()).toBe('drum-machine-loop.wav');
});

test('serves a web manifest and service worker in production', async ({ page }) => {
  await page.goto('/app.html');
  const manifest = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(manifest).toBe('./manifest.webmanifest');
  const response = await page.request.get('/manifest.webmanifest');
  expect(response.ok()).toBe(true);
  const sw = await page.request.get('/sw.js');
  expect(sw.ok()).toBe(true);
});

test('works offline after the service worker installs', async ({ page, context }) => {
  await page.goto('/app.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('h1')).toHaveText('Groovebox');
  await context.setOffline(false);
});

test('drum mix mute/volume persist and stems export downloads a zip', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('details.drum-mix-menu summary').click();
  await page.locator('button[aria-label="Mute Kick"]').click();
  await page.locator('input[aria-label="Kick volume"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '50';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.reload();
  await page.locator('details.drum-mix-menu summary').click();
  await expect(page.locator('button[aria-label="Mute Kick"]')).toHaveClass(/active/);
  await expect(page.locator('input[aria-label="Kick volume"]')).toHaveValue('50');
  await page.locator('input[aria-label="Kick pan"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '-50';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('input[aria-label="Kick pan"]')).toHaveValue('-50');
  await page.locator('input[aria-label="Kick reverb send"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '40';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('input[aria-label="Kick reverb send"]')).toHaveValue('40');
  await page.locator('details.session-menu summary').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.export-stems').click(),
  ]);
  expect(download.suggestedFilename()).toBe('groovebox-stems.zip');
});

test('synth modulation and reverb controls persist across reload', async ({ page }) => {
  await page.goto('/app.html');
  const setRange = async (label: string, value: string) => {
    await page.locator(`input[aria-label="${label}"]`).evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  };
  await setRange('Synth vibrato depth', '40');
  await setRange('Synth vibrato rate', '7.5');
  await setRange('Synth filter envelope', '30');
  await setRange('Reverb mix', '25');
  await setRange('Reverb size', '2.5');
  await page.reload();
  await expect(page.locator('input[aria-label="Synth vibrato depth"]')).toHaveValue('40');
  await expect(page.locator('input[aria-label="Synth vibrato rate"]')).toHaveValue('7.5');
  await expect(page.locator('input[aria-label="Synth filter envelope"]')).toHaveValue('30');
  await expect(page.locator('input[aria-label="Reverb mix"]')).toHaveValue('25');
  await expect(page.locator('input[aria-label="Reverb size"]')).toHaveValue('2.5');
});

test('four slots keep independent steps and bpm and chain accepts C/D', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('.slot-button[data-slot="c"]').click();
  await page.locator('.step-count[data-steps="8"]').click();
  await page.locator('input[aria-label="Tempo in BPM"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '180';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('.step[data-voice="snare"][data-step="4"]').click();
  await page.locator('.slot-button[data-slot="a"]').click();
  await expect(page.locator('.step-count.active')).toHaveText('16');
  await expect(page.locator('input[aria-label="Tempo in BPM"]')).toHaveValue('120');
  await expect(page.locator('.step[data-voice="kick"][data-step="0"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('input[aria-label="Song chain"]').fill('AC');
  await page.locator('input[aria-label="Song chain"]').dispatchEvent('change');
  await page.reload();
  await expect(page.locator('input[aria-label="Song chain"]')).toHaveValue('AC');
  await page.locator('.slot-button[data-slot="c"]').click();
  await expect(page.locator('.step-count.active')).toHaveText('8');
  await expect(page.locator('input[aria-label="Tempo in BPM"]')).toHaveValue('180');
  await expect(page.locator('.step[data-voice="snare"][data-step="4"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('record and MIDI buttons are present and record toggles playback', async ({ page }) => {
  await page.goto('/app.html');
  const record = page.locator('button[aria-label="Rec — record MIDI input"]');
  const midi = page.locator('button[aria-label="Toggle MIDI input"]');
  await expect(record).toBeVisible();
  await expect(midi).toBeVisible();
  await expect(page.locator('button[aria-label="MIDI CC learn"]')).toBeVisible();
  await record.click();
  await expect(record).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.play')).toHaveText('Stop');
  await page.locator('.play').click();
  await expect(record).toHaveAttribute('aria-pressed', 'false');
});

test('chain chips remove steps and duplicate slot copies the pattern', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  const chain = page.locator('input[aria-label="Song chain"]');
  await chain.fill('AC');
  await chain.dispatchEvent('change');
  await expect(page.locator('.chain-chip')).toHaveCount(2);
  await page.locator('.chain-chip').first().click();
  await expect(chain).toHaveValue('C');
  await expect(page.locator('.chain-chip')).toHaveCount(1);
  await page.locator('details.session-menu summary').click();
  await page.locator('.duplicate-slot').click();
  await expect(page.locator('.slot-button.active')).toHaveText('B');
  await expect(page.locator('.step[data-voice="kick"][data-step="0"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('visual regression: slot bar layout is stable', async ({ page }) => {
  await page.goto('/app.html');
  await page.addStyleTag({ content: '.slot-button { color: transparent !important; }' });
  await expect(page.locator('.slot-row')).toHaveScreenshot('slot-row.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.02,
  });
});

test('mobile layout: sticky compact transport, 40px steps and scroll hint', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  const metrics = await page.evaluate(() => {
    const top = document.querySelector('.top-row')?.getBoundingClientRect();
    const step = document.querySelector('.step')?.getBoundingClientRect();
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      topHeight: top?.height ?? 0,
      stepWidth: step?.width ?? 0,
      hintVisible: getComputedStyle(document.querySelector('.scroll-hint') as Element).display,
    };
  });
  expect(metrics.overflow).toBe(0);
  expect(metrics.topHeight).toBeLessThanOrEqual(70);
  expect(metrics.stepWidth).toBeGreaterThanOrEqual(36);
  expect(metrics.hintVisible).toBe('none');
  await expect(page.locator('button[aria-label="8×2 toggle compact grid"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('button[aria-label="8×2 toggle compact grid"]').click();
  const wide = await page.evaluate(() => {
    const step = document.querySelector('.step')?.getBoundingClientRect();
    const hint = document.querySelector('.scroll-hint') as HTMLElement;
    return { stepWidth: step?.width ?? 0, hintHidden: hint.hidden };
  });
  expect(wide.stepWidth).toBeGreaterThanOrEqual(40);
  expect(wide.hintHidden).toBe(false);
  await page.locator('button[aria-label="8×2 toggle compact grid"]').click();
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(100);
  const stickyTop = await page.evaluate(() =>
    Math.round(document.querySelector('.top-row')?.getBoundingClientRect().top ?? -999),
  );
  expect(stickyTop).toBe(0);
});

test('drum sound shaping and synth filter type persist', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.drum-sound-menu summary').click();
  const setRange = async (label: string, value: string) => {
    await page.locator(`input[aria-label="${label}"]`).evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  };
  await setRange('Kick tune', '-4');
  await setRange('Kick decay', '160');
  await setRange('Kick tone', '75');
  await page.selectOption('select[aria-label="Synth filter type"]', 'highpass');
  await page.reload();
  await page.locator('details.drum-sound-menu summary').click();
  await expect(page.locator('input[aria-label="Kick tune"]')).toHaveValue('-4');
  await expect(page.locator('input[aria-label="Kick decay"]')).toHaveValue('160');
  await expect(page.locator('input[aria-label="Kick tone"]')).toHaveValue('75');
  await expect(page.locator('select[aria-label="Synth filter type"]')).toHaveValue('highpass');
});

test('example session JSON files are served by the frontend', async ({ request }) => {
  for (const name of ['neon-drive', 'boom-bap-lounge', 'acid-warehouse', 'trap-night']) {
    const response = await request.get(`/examples/${name}.json`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.version).toBe(20);
  }
});

test('landing page links to examples and opens the groovebox', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Make beats');
  await expect(page.locator('.example-card')).toHaveCount(4);
  await expect(page.locator('a.cta[href="./app.html"]')).toBeVisible();
  await expect(page.locator('.example-actions a[href="./examples/trap-night.json"]')).toBeVisible();
  const html = await request.get('/app.html');
  expect(html.status()).toBe(200);
  await page.locator('a[href="./app.html#song=acid-warehouse"]').first().click();
  await expect(page).toHaveURL(/app\.html#song=acid-warehouse/);
  await expect(page.locator('h1')).toHaveText('Groovebox');
});

test('old #song links redirect from the landing page to the app', async ({ page }) => {
  await page.goto('/#song=trap-night');
  await expect(page).toHaveURL(/app\.html#song=trap-night/);
  await expect(page.locator('h1')).toHaveText('Groovebox');
});

test('copy/paste slot, session library, shortcuts overlay and light theme', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('details.session-menu summary').click();
  await page.locator('.copy-slot').click();
  await page.locator('.slot-button[data-slot="b"]').click();
  await page.locator('details.session-menu summary').click();
  await page.locator('.paste-slot').click();
  await expect(page.locator('.step[data-voice="kick"][data-step="0"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('details.session-menu summary').click();
  await page.locator('input[aria-label="Library name"]').fill('Test session');
  await page.locator('.library-save').click();
  await expect(page.locator('select[aria-label="Saved sessions"] option')).toContainText([
    'Library…',
    'Test session',
  ]);
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('select[aria-label="Saved sessions"]').selectOption('Test session');
  await expect(page.locator('.step[data-voice="kick"][data-step="0"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('?');
  await expect(page.locator('.shortcuts-overlay')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.shortcuts-overlay')).toBeHidden();
  await page.locator('button[aria-label="Toggle theme"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('song mode sections add, reorder, persist and replace chain', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.song-menu summary').click();
  await page.selectOption('select[aria-label="New song section slot"]', 'b');
  await page.locator('input[aria-label="New song section repeats"]').fill('2');
  await page.locator('.song-add').click();
  await page.selectOption('select[aria-label="New song section slot"]', 'c');
  await page.locator('.song-add').click();
  await expect(page.locator('.song-row')).toHaveCount(2);
  await expect(page.locator('select[aria-label="Song section 1 slot"]')).toHaveValue('b');
  await expect(page.locator('input[aria-label="Song section 1 repeats"]')).toHaveValue('2');
  await page.locator('button[aria-label="Move section 2 up"]').click();
  await expect(page.locator('select[aria-label="Song section 1 slot"]')).toHaveValue('c');
  await page.reload();
  await page.locator('details.song-menu summary').click();
  await expect(page.locator('.song-row')).toHaveCount(2);
  await expect(page.locator('select[aria-label="Song section 1 slot"]')).toHaveValue('c');
  await expect(page.locator('select[aria-label="Song section 2 slot"]')).toHaveValue('b');
  await expect(page.locator('input[aria-label="Song section 2 repeats"]')).toHaveValue('2');
});

test('performance brush stores probability, ratchet and humanize per step', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.perf-menu summary').click();
  const setRange = async (label: string, value: string) => {
    await page.locator(`input[aria-label="${label}"]`).evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  };
  await setRange('Perf probability', '50');
  await setRange('Perf ratchet', '3');
  await setRange('Perf humanize', '25');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  const stored = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('drum-machine/session') || '{}');
    return {
      p: s.pattern.drumProbability.kick[0],
      r: s.pattern.drumRatchet.kick[0],
      h: s.pattern.drumHumanize.kick[0],
    };
  });
  expect(stored).toEqual({ p: 50, r: 3, h: 25 });
  await page.reload();
  const reloaded = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('drum-machine/session') || '{}');
    return {
      p: s.pattern.drumProbability.kick[0],
      r: s.pattern.drumRatchet.kick[0],
      h: s.pattern.drumHumanize.kick[0],
    };
  });
  expect(reloaded).toEqual({ p: 50, r: 3, h: 25 });
});

test('per-line delay time persists', async ({ page }) => {
  await page.goto('/app.html');
  await page.selectOption('select[aria-label="Synth delay time"]', '2');
  await page.reload();
  await expect(page.locator('select[aria-label="Synth delay time"]')).toHaveValue('2');
});

test('drum sample upload stores metadata and trim persists', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.samples-menu summary').click();
  const sampleRate = 8000;
  const samples = 800;
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    buffer.writeInt16LE(
      Math.round(Math.sin((i / sampleRate) * 440 * Math.PI * 2) * 8000),
      44 + i * 2,
    );
  }
  await page.locator('input[aria-label="Sample file"]').setInputFiles({
    name: 'test-kick.wav',
    mimeType: 'audio/wav',
    buffer,
  });
  await expect(page.locator('.sample-name')).toHaveText('test-kick.wav');
  await page.locator('input[aria-label="Sample start"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '20';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.reload();
  await page.locator('details.samples-menu summary').click();
  await expect(page.locator('.sample-name')).toHaveText('test-kick.wav');
  await expect(page.locator('input[aria-label="Sample start"]')).toHaveValue('20');
});

test('synth LFO and chorus/phaser controls persist', async ({ page }) => {
  await page.goto('/app.html');
  await page.selectOption('select[aria-label="Synth LFO target"]', 'cutoff');
  const setRange = async (label: string, value: string) => {
    await page.locator(`input[aria-label="${label}"]`).evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  };
  await setRange('Synth LFO rate', '2.5');
  await setRange('Synth LFO depth', '60');
  await setRange('Chorus mix', '30');
  await setRange('Phaser mix', '25');
  await page.reload();
  await expect(page.locator('select[aria-label="Synth LFO target"]')).toHaveValue('cutoff');
  await expect(page.locator('input[aria-label="Synth LFO rate"]')).toHaveValue('2.5');
  await expect(page.locator('input[aria-label="Synth LFO depth"]')).toHaveValue('60');
  await expect(page.locator('input[aria-label="Chorus mix"]')).toHaveValue('30');
  await expect(page.locator('input[aria-label="Phaser mix"]')).toHaveValue('25');
});

test('MIDI clock sync button toggles and persists', async ({ page }) => {
  await page.goto('/app.html');
  const sync = page.locator('button[aria-label="Toggle MIDI clock sync"]');
  await expect(sync).toBeVisible();
  await expect(sync).toHaveAttribute('aria-pressed', 'false');
  await sync.click();
  await expect(sync).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('button[aria-label="Toggle MIDI clock sync"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('record quantize and metronome accent persist', async ({ page }) => {
  await page.goto('/app.html');
  await page.selectOption('select[aria-label="Record quantize"]', '4');
  await page.selectOption('select[aria-label="Metronome accent"]', 'half');
  await page.reload();
  await expect(page.locator('select[aria-label="Record quantize"]')).toHaveValue('4');
  await expect(page.locator('select[aria-label="Metronome accent"]')).toHaveValue('half');
});

test('synth parameter panels collapse and expand', async ({ page }) => {
  await page.goto('/app.html');
  const tone = page.locator('.param-panel').first();
  const title = tone.locator('.param-title');
  await expect(title).toHaveAttribute('aria-expanded', 'true');
  await title.click();
  await expect(title).toHaveAttribute('aria-expanded', 'false');
  await expect(tone.locator('.param-grid')).toBeHidden();
  await title.click();
  await expect(title).toHaveAttribute('aria-expanded', 'true');
  await expect(tone.locator('.param-grid')).toBeVisible();
});

test('share QR modal renders a QR code for the current session', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.session-menu summary').click();
  await page.locator('.share-qr').click();
  await expect(page.locator('.qr-overlay')).toBeVisible();
  await expect(page.locator('.qr-code svg')).toBeVisible();
  await expect(page.locator('.qr-note')).toContainText('characters');
  await page.locator('.qr-close').click();
  await expect(page.locator('.qr-overlay')).toBeHidden();
});

test('accessibility: landing and app have no serious axe violations', async ({ page }) => {
  await page.goto('/');
  const landing = await new AxeBuilder({ page }).analyze();
  const landingSerious = landing.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(landingSerious).toEqual([]);
  await page.goto('/app.html');
  const app = await new AxeBuilder({ page }).analyze();
  const appSerious = app.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(appSerious).toEqual([]);
});

test('exported WAV is non-silent stereo and respects drum pan', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('details.drum-mix-menu summary').click();
  await page.locator('input[aria-label="Kick pan"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '-100';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.locator('details.session-menu summary').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.export-wav').click(),
  ]);
  const path = await download.path();
  expect(path).toBeTruthy();
  const buffer = readFileSync(path as string);
  expect(buffer.toString('ascii', 0, 4)).toBe('RIFF');
  const channels = buffer.readUInt16LE(22);
  expect(channels).toBe(2);
  const dataSize = buffer.readUInt32LE(40);
  let left = 0;
  let right = 0;
  let count = 0;
  for (let offset = 44; offset + 4 <= 44 + dataSize; offset += 4) {
    const l = buffer.readInt16LE(offset) / 32768;
    const r = buffer.readInt16LE(offset + 2) / 32768;
    left += l * l;
    right += r * r;
    count += 1;
  }
  const leftRms = Math.sqrt(left / count);
  const rightRms = Math.sqrt(right / count);
  expect(leftRms).toBeGreaterThan(0.001);
  expect(leftRms).toBeGreaterThan(rightRms * 3);
});

test('demo song share URL fits in QR and LFO controls disable when off', async ({ page }) => {
  await page.goto('/app.html#song=trap-night');
  await page.locator('details.session-menu summary').click();
  await page.locator('.share-qr').click();
  await expect(page.locator('.qr-code svg')).toBeVisible();
  await expect(page.locator('.qr-note')).toContainText('characters');
  await page.locator('.qr-close').click();
  const lfoRate = page.locator('input[aria-label="Synth LFO rate"]');
  await expect(lfoRate).toBeDisabled();
  await page.selectOption('select[aria-label="Synth LFO target"]', 'cutoff');
  await expect(lfoRate).toBeEnabled();
  await expect(page.locator('.grid-legend')).toContainText('Active step');
});

test('toolbar labels align and no control label is clipped', async ({ page }) => {
  await page.goto('/app.html');
  const metrics = await page.evaluate(() => {
    const labels = [...document.querySelectorAll('.control-label')];
    const clipped = labels
      .filter((el) => el.scrollWidth > el.clientWidth + 1)
      .map((el) => el.textContent);
    const findTop = (text: string) => {
      const label = labels.find((el) => el.textContent === text);
      return label ? Math.round(label.getBoundingClientRect().top) : -1;
    };
    return {
      clipped,
      tempo: findTop('Tempo'),
      swing: findTop('Swing'),
      arrangement: findTop('Arrangement'),
    };
  });
  expect(metrics.clipped).toEqual([]);
  expect(Math.abs(metrics.tempo - metrics.swing)).toBeLessThanOrEqual(2);
  expect(metrics.arrangement).toBeGreaterThan(0);
});

test('simple mode hides advanced controls and persists', async ({ page }) => {
  await page.goto('/app.html');
  const simple = page.locator('button[aria-label="Toggle Simple mode"]');
  await expect(simple).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.midi-button')).toBeVisible();
  await simple.click();
  await expect(simple).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.midi-button')).toBeHidden();
  await expect(page.locator('.panel-mod')).toBeHidden();
  await page.reload();
  await expect(page.locator('button[aria-label="Toggle Simple mode"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.midi-button')).toBeHidden();
});

test('landing demo button starts and stops the synthesized preview', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto('/');
  const button = page.locator('#demo-play');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(button).toContainText('Stop demo');
  await page.waitForTimeout(300);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(button).toContainText('Play demo');
  expect(errors).toEqual([]);
});

test('mobile synth grid has scroll affordance', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  await expect(page.locator('.synth-scroll')).toBeVisible();
  await expect(page.locator('.synth-scroll')).toHaveClass(/synth-scroll/);
});

test('mobile compact active steps have no overlapping glow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  const shadow = await page
    .locator('.grid.compact .step.active')
    .first()
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(shadow).toBe('none');
});

test('synth active steps have no overlapping glow', async ({ page }) => {
  await page.goto('/app.html');
  const step = page.locator('.synth-step').first();
  await step.click();
  const shadow = await page
    .locator('.synth-step.active')
    .first()
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(shadow).toBe('none');
});

test('mobile menus stay inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  const menus = [
    'details.drum-mix-menu',
    'details.drum-sound-menu',
    'details.samples-menu',
    'details.perf-menu',
    'details.song-menu',
    'details.session-menu',
  ];
  for (const selector of menus) {
    const menu = page.locator(selector);
    await menu.locator('summary').click();
    const panel = menu.locator('.menu-panel');
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(390);
    await menu.locator('summary').click();
  }
});

test('landing theme toggle persists and syncs with the app', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#theme-toggle');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.goto('/app.html');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('button[aria-label="Toggle theme"]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
  await page.goto('/');
  await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'false');
});

test('landing light theme has no serious axe violations', async ({ page }) => {
  await page.goto('/');
  await page.locator('#theme-toggle').click();
  const result = await new AxeBuilder({ page }).analyze();
  const serious = result.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(serious).toEqual([]);
});

test('landing header stays aligned and inside mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const info = await page.evaluate(() => {
    const nav = document.querySelector('.landing-nav') as HTMLElement;
    const items = [...nav.querySelectorAll('a, button')].map((el) => {
      const r = el.getBoundingClientRect();
      return { text: (el.textContent ?? '').trim(), center: r.top + r.height / 2 };
    });
    const centers = items.map((item) => item.center);
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      spread: Math.max(...centers) - Math.min(...centers),
      allVisible: items.every((item) => item.text.length > 0),
    };
  });
  expect(info.overflow).toBe(0);
  expect(info.spread).toBeLessThanOrEqual(2);
  expect(info.allVisible).toBe(true);
});

test('first-run tour walks through grid, play and examples', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.removeItem('groovebox/tour-done');
    } catch {
      // Ignore storage errors.
    }
  });
  await page.goto('/app.html');
  const tour = page.locator('.tour-overlay');
  await expect(tour).toBeVisible({ timeout: 3000 });
  await expect(tour).toContainText('1 / 3');
  await expect(tour.locator('h2')).toHaveText('Crea il tuo beat');
  await tour.locator('.tour-next').click();
  await expect(tour).toContainText('2 / 3');
  await tour.locator('.tour-next').click();
  await expect(tour).toContainText('3 / 3');
  await tour.locator('.tour-next').click();
  await expect(tour).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('groovebox/tour-done'))).toBe('1');
});

test('mobile synth panels behave as an accordion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  const panels = page.locator('.param-panel');
  const tone = panels.nth(0);
  const shape = panels.nth(1);
  const mod = panels.nth(2);
  await expect(tone.locator('.param-title')).toHaveAttribute('aria-expanded', 'true');
  await tone.locator('.param-title').click();
  await expect(tone.locator('.param-title')).toHaveAttribute('aria-expanded', 'false');
  await tone.locator('.param-title').click();
  await expect(tone.locator('.param-title')).toHaveAttribute('aria-expanded', 'true');
  await expect(shape.locator('.param-title')).toHaveAttribute('aria-expanded', 'false');
  await expect(mod.locator('.param-title')).toHaveAttribute('aria-expanded', 'false');
});

test('landing uses the dedicated mobile preview on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const src = await page
    .locator('.hero-preview img')
    .evaluate((img) => (img as HTMLImageElement).currentSrc);
  expect(src).toMatch(/demo-mobile\.(webp|png)/);
});

test('synth chord and note length persist', async ({ page }) => {
  await page.goto('/app.html');
  await page.selectOption('select[aria-label="Synth chord"]', 'minor');
  await page.locator('details.perf-menu summary').click();
  const step = page.locator('.synth-step').first();
  await step.click();
  await page.selectOption('select[aria-label="Note length"]', '2');
  await page.reload();
  await expect(page.locator('select[aria-label="Synth chord"]')).toHaveValue('minor');
  const lengths = await page.evaluate(() => {
    const raw = localStorage.getItem('drum-machine/session');
    if (!raw) {
      return [];
    }
    const session = JSON.parse(raw);
    return session.pattern.lines.flatMap((line: { noteLength: number[][] }) =>
      line.noteLength.flat(),
    );
  });
  expect(lengths).toContain(2);
});

test('note length selector marks sustained and short steps with undo/redo', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.perf-menu summary').click();
  const select = page.locator('select[aria-label="Note length"]');
  await expect(select).toBeDisabled();
  const cell = page.locator('.synth-step[data-pitch="11"][data-step="0"]');
  await cell.click();
  await expect(select).toBeEnabled();
  await expect(select).toHaveValue('1');
  await expect(cell).not.toHaveClass(/sustained/);

  await select.selectOption('2');
  await expect(cell).toHaveClass(/sustained/);
  await expect(cell).toHaveAttribute('data-note-length', '2');
  await expect(cell).toHaveAttribute('aria-label', /note length 2 steps/);

  await page.locator('button.history-button', { hasText: 'Undo' }).click();
  await expect(cell).not.toHaveClass(/sustained/);
  await expect(select).toHaveValue('1');
  await page.locator('button.history-button', { hasText: 'Redo' }).click();
  await expect(cell).toHaveClass(/sustained/);
  await expect(select).toHaveValue('2');

  await select.selectOption('0.5');
  await expect(cell).toHaveClass(/short/);
  await expect(cell).not.toHaveClass(/sustained/);
  await expect(cell).toHaveAttribute('data-note-length', '0.5');

  await cell.click();
  await expect(select).toBeDisabled();
  await expect(cell).not.toHaveClass(/short/);
});

test('Fill arms last-beat drum fill and persists', async ({ page }) => {
  await page.goto('/app.html');
  const fill = page.locator('button[aria-label="Fill — add drum fill on last beat"]');
  await expect(fill).toHaveAttribute('aria-pressed', 'false');
  await fill.click();
  await expect(fill).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(
    page.locator('button[aria-label="Fill — add drum fill on last beat"]'),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('master EQ and sidechain controls persist', async ({ page }) => {
  await page.goto('/app.html');
  const set = async (label: string, value: string) => {
    await page.locator(`input[aria-label="${label}"]`).evaluate((el, v) => {
      const input = el as HTMLInputElement;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  };
  await set('EQ low', '4');
  await set('EQ mid', '-3');
  await set('EQ high', '2');
  await set('Sidechain', '50');
  await page.reload();
  await expect(page.locator('input[aria-label="EQ low"]')).toHaveValue('4');
  await expect(page.locator('input[aria-label="EQ mid"]')).toHaveValue('-3');
  await expect(page.locator('input[aria-label="EQ high"]')).toHaveValue('2');
  await expect(page.locator('input[aria-label="Sidechain"]')).toHaveValue('50');
});

test('user synth presets save and load', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.line-menu summary').click();
  await page.locator('input[aria-label="User preset name"]').fill('My Bright');
  await page.locator('.save-user-preset').click();
  await page.reload();
  await page.locator('details.line-menu summary').click();
  const load = page.locator('.load-user-preset');
  await expect(load).toContainText('My Bright');
  await load.click();
  const saved = await page.evaluate(() => localStorage.getItem('groovebox/user-presets'));
  expect(saved).toContain('My Bright');
});

test('LFO tempo sync persists and audio recording downloads WebM', async ({ page }) => {
  await page.goto('/app.html');
  await page.selectOption('select[aria-label="Synth LFO target"]', 'cutoff');
  await page.selectOption('select[aria-label="Synth LFO sync"]', '1/8');
  await page.reload();
  await expect(page.locator('select[aria-label="Synth LFO sync"]')).toHaveValue('1/8');
  await page.locator('details.session-menu summary').click();
  const rec = page.locator('.audio-rec');
  await expect(rec).toBeVisible();
  await rec.click();
  await page.waitForTimeout(300);
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }),
    rec.click(),
  ]);
  expect(download.suggestedFilename()).toBe('groovebox-recording.webm');
});

test('remix query opens Simple mode and player page is available', async ({ page }) => {
  await page.goto('/app.html?simple=1#song=trap-night');
  await expect(page.locator('button[aria-label="Toggle Simple mode"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goto('/player.html');
  await expect(page.locator('#player-info')).toContainText('No shared session');
});

test('session name appears on QR cover and persists', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('details.session-menu summary').click();
  await page.locator('input[aria-label="Session name"]').fill('Friday Sketch');
  await page.locator('.share-qr').click();
  await expect(page.locator('.qr-cover')).toContainText('Friday Sketch');
  await expect(page.locator('.qr-cover')).toContainText('BPM');
  await page.reload();
  await page.locator('details.session-menu summary').click();
  await expect(page.locator('input[aria-label="Session name"]')).toHaveValue('Friday Sketch');
});

test('empty grid offers quick start groove', async ({ page }) => {
  await page.goto('/app.html');
  const empty = page.locator('.empty-state');
  await expect(empty).toBeVisible();
  await page.locator('.quick-start').click();
  await expect(empty).toBeHidden();
  expect(await page.locator('.step.active').count()).toBeGreaterThan(0);
});

test('visual regression: mobile compact grid is stable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app.html');
  await expect(page.locator('.grid.compact')).toHaveScreenshot('mobile-grid.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.03,
  });
});

test('visual regression: light theme slot bar is stable', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('button[aria-label="Toggle theme"]').click();
  await page.addStyleTag({ content: '.slot-button { color: transparent !important; }' });
  await expect(page.locator('.slot-row')).toHaveScreenshot('slot-row-light.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.02,
  });
});

test('WAV export includes fill and sidechain', async ({ page }) => {
  await page.goto('/app.html');
  await page.locator('.step[data-voice="kick"][data-step="0"]').click();
  await page.locator('button[aria-label="Fill — add drum fill on last beat"]').click();
  await page.locator('input[aria-label="Sidechain"]').evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = '60';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.locator('details.session-menu summary').click();
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 30000 }),
    page.locator('.export-wav').click(),
  ]);
  expect(download.suggestedFilename()).toBe('drum-machine-loop.wav');
});

test('synth length brush writes varied note lengths directly', async ({ page }) => {
  await page.goto('/app.html');
  const brush = page.locator('select[aria-label="Synth note length"]');
  await expect(brush).toHaveValue('1');
  await brush.selectOption('4');
  const longCell = page.locator('.synth-step[data-pitch="11"][data-step="1"]');
  await longCell.click();
  await expect(longCell).toHaveClass(/sustained/);
  await expect(longCell).toHaveAttribute('data-note-length', '4');
  await expect(page.locator('.synth-step[data-pitch="11"][data-step="2"]')).toHaveClass(
    /note-tail/,
  );
  await expect(page.locator('.synth-step[data-pitch="11"][data-step="4"]')).toHaveClass(
    /note-tail-last/,
  );
  await expect(page.locator('.synth-step[data-pitch="11"][data-step="5"]')).not.toHaveClass(
    /note-tail/,
  );

  await brush.selectOption('0.5');
  const shortCell = page.locator('.synth-step[data-pitch="10"][data-step="1"]');
  await shortCell.click();
  await expect(shortCell).toHaveClass(/short/);
  await expect(shortCell).toHaveAttribute('data-note-length', '0.5');

  await page.reload();
  await expect(brush).toHaveValue('0.5');
  await expect(page.locator('.synth-step[data-pitch="11"][data-step="1"]')).toHaveClass(
    /sustained/,
  );
});
