import qrcode from 'qrcode-generator';

export interface QrModalController {
  open(options: { name: string; meta: string; url: string }): void;
  close(): void;
  isOpen(): boolean;
}

export function createQrModal(): QrModalController {
  const overlay = document.createElement('div');
  overlay.className = 'qr-overlay';
  overlay.hidden = true;
  const card = document.createElement('div');
  card.className = 'qr-card';
  const title = document.createElement('h2');
  title.textContent = 'Share QR';
  const cover = document.createElement('div');
  cover.className = 'qr-cover';
  const coverName = document.createElement('strong');
  const coverMeta = document.createElement('span');
  cover.append(coverName, coverMeta);
  const code = document.createElement('div');
  code.className = 'qr-code';
  const note = document.createElement('p');
  note.className = 'qr-note';
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'preset qr-close';
  closeButton.textContent = 'Close';
  closeButton.addEventListener('click', () => {
    overlay.hidden = true;
  });
  card.append(title, cover, code, note, closeButton);
  overlay.append(card);
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      overlay.hidden = true;
    }
  });
  document.body.append(overlay);

  return {
    open({ name, meta, url }) {
      coverName.textContent = name || 'Groovebox session';
      coverMeta.textContent = meta;
      code.replaceChildren();
      note.textContent = '';
      try {
        const qr = qrcode(0, 'L');
        qr.addData(url);
        qr.make();
        code.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
        note.textContent = `${url.length} characters — scan to open this session`;
      } catch {
        note.textContent = `Share URL is too long for a QR code (${url.length} characters). Use Copy link instead.`;
      }
      overlay.hidden = false;
    },
    close() {
      overlay.hidden = true;
    },
    isOpen() {
      return !overlay.hidden;
    },
  };
}
