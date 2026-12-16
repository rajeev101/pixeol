'use client';

import { useEffect } from 'react';

export function useServiceWorker() {
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    // Check if Service Workers are supported
    if (!('serviceWorker' in navigator)) {
      console.log('Service Workers not supported in this browser');
      return;
    }

    // Register Service Worker
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        console.log('Service Worker registered successfully:', registration);

        // Check for updates periodically
        setInterval(() => {
          registration.update();
        }, 60000); // Check every minute
      })
      .catch((error) => {
        console.log('Service Worker registration failed:', error);
      });

    // Handle Service Worker messages
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SKIP_WAITING',
      });
    }

    // Listen for new Service Worker versions
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('Service Worker updated and activated');
      // Optional: Show notification to user about update
    });
  }, []);
}

// Utility function to clear cache (useful for debugging)
export async function clearCache() {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
    console.log('Cache cleared');
  }
}

// Utility function to get cache size
export async function getCacheSize() {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    const estimate = await navigator.storage.estimate();
    if (estimate.usage !== undefined && estimate.quota !== undefined) {
      return {
        usage: estimate.usage,
        quota: estimate.quota,
        percentUsed: (estimate.usage / estimate.quota) * 100,
      };
    }
  }
  return null;
}
