
'use client';

import { useEffect, useState } from 'react';

export default function ServiceWorkerRegister() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let registration: ServiceWorkerRegistration;
    let reloadOnControllerChange = false;

    const handleControllerChange = () => {
      if (reloadOnControllerChange) {
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener(
      'controllerchange',
      handleControllerChange
    );

    const registerServiceWorker = async () => {
      try {
        registration = await navigator.serviceWorker.register(
          '/Cerdik-Pintar/sw.js',
          { scope: '/Cerdik-Pintar/' }
        );

        const checkForUpdate = () => {
          if (registration.waiting && navigator.serviceWorker.controller) {
            setUpdateAvailable(true);
          }
        };

        checkForUpdate();

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;

          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              setUpdateAvailable(true);
            }
          });
        });
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    };

    registerServiceWorker();

    return () => {
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange
      );
    };
  }, []);

  const updateApp = async () => {
    const registration = await navigator.serviceWorker.getRegistration(
      '/Cerdik-Pintar/'
    );

    if (registration?.waiting) {
      reloadOnControllerChange = true;
      registration.waiting.postMessage('SKIP_WAITING');
    }
  };

  if (!updateAvailable) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-[9999] rounded-xl bg-blue-700 p-4 text-white shadow-xl">
      <p className="font-semibold">
        Versi baharu Cerdik Pintar tersedia!
      </p>

      <p className="mt-1 text-sm">
        Kemas kini aplikasi untuk menikmati versi terkini.
      </p>

      <button
        onClick={updateApp}
        className="mt-3 w-full rounded-lg bg-white px-4 py-2 font-semibold text-blue-700"
      >
        Kemas Kini Sekarang
      </button>
    </div>
  );
}
