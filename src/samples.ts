const DB_NAME = 'groovebox-samples';
const STORE = 'samples';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
  });
}

export async function saveSample(id: string, data: ArrayBuffer): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(data, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Sample save failed'));
  });
  db.close();
}

export async function loadSample(id: string): Promise<ArrayBuffer | null> {
  const db = await openDb();
  const result = await new Promise<ArrayBuffer | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(id);
    request.onsuccess = () => resolve((request.result as ArrayBuffer | undefined) ?? null);
    request.onerror = () => reject(request.error ?? new Error('Sample load failed'));
  });
  db.close();
  return result;
}

export async function deleteSample(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Sample delete failed'));
  });
  db.close();
}

export function playSample(
  ctx: BaseAudioContext,
  output: AudioNode,
  buffer: AudioBuffer,
  time: number,
  velocity: number,
  pan: number,
  start: number,
  end: number,
  send?: { node: AudioNode; gain: number },
): void {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const startOffset = Math.min(1, Math.max(0, start)) * buffer.duration;
  const endOffset = Math.min(1, Math.max(start + 0.001, end)) * buffer.duration;
  const duration = Math.max(0.005, endOffset - startOffset);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(Math.max(0, velocity), time);
  let destination: AudioNode = output;
  if (pan !== 0) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.min(1, Math.max(-1, pan)), time);
    panner.connect(output);
    destination = panner;
  }
  source.connect(gain).connect(destination);
  if (send && send.gain > 0) {
    const sendGain = ctx.createGain();
    sendGain.gain.setValueAtTime(Math.min(1, Math.max(0, send.gain)), time);
    gain.connect(sendGain).connect(send.node);
  }
  source.start(time, startOffset, duration);
  source.stop(time + duration + 0.05);
}
