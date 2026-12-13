
'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(
        '/Cerdik-Pintar/sw.js',
        { scope: '/Cerdik-Pintar/' }
      ).catch((error) => {
        console.error('Service Worker registration failed:', error);
      });
    }
  }, []);

  return null;
}
