'use client';

import { useServiceWorker } from '@/lib/useServiceWorker';

export function ServiceWorkerProvider() {
  useServiceWorker();
  return null;
}
