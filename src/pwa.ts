export function setupOfflinePill(): void {
  const pill = document.createElement('div');
  pill.className = 'offline-pill';
  pill.textContent = 'Offline — changes are saved locally';
  pill.hidden = navigator.onLine;
  document.body.append(pill);
  window.addEventListener('offline', () => {
    pill.hidden = false;
  });
  window.addEventListener('online', () => {
    pill.hidden = true;
  });
}

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return;
  }
  const hadController = navigator.serviceWorker.controller !== null;
  let toastShown = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || toastShown) {
      return;
    }
    toastShown = true;
    const toast = document.createElement('div');
    toast.className = 'update-toast';
    toast.setAttribute('role', 'status');
    const label = document.createElement('span');
    label.textContent = 'New version available';
    const reload = document.createElement('button');
    reload.type = 'button';
    reload.className = 'preset';
    reload.textContent = 'Reload';
    reload.addEventListener('click', () => {
      window.location.reload();
    });
    toast.append(label, reload);
    document.body.append(toast);
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              void registration.update();
            }
          });
        });
      })
      .catch(() => {});
  });
}
