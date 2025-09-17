// Service Worker for Offline Story Reading
const CACHE_NAME = 'storybook-v1';
const OFFLINE_CACHE = 'offline-stories-v1';

// Files to cache for offline use
const urlsToCache = [
  '/',
  '/library',
  '/create',
  '/static/js/bundle.js',
  '/static/css/main.css',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Install event - cache essential files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.log('Cache install failed:', err))
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }

        return fetch(event.request).then(fetchResponse => {
          // Cache successful responses
          if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
            return fetchResponse;
          }

          // Clone the response for caching
          const responseToCache = fetchResponse.clone();

          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });

          return fetchResponse;
        }).catch(() => {
          // Return offline page for navigation requests
          if (event.request.destination === 'document') {
            return caches.match('/offline.html');
          }
        });
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME && cacheName !== OFFLINE_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Message event - handle story caching requests
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'CACHE_STORY') {
    const { story } = event.data;

    // Cache story data
    caches.open(OFFLINE_CACHE).then(cache => {
      const storyUrl = `/api/stories/story/${story.id}`;
      const response = new Response(JSON.stringify(story), {
        headers: { 'Content-Type': 'application/json' }
      });

      cache.put(storyUrl, response);

      // Cache story images
      if (story.pages) {
        story.pages.forEach(page => {
          if (page.imageUrl) {
            fetch(page.imageUrl).then(imgResponse => {
              cache.put(page.imageUrl, imgResponse);
            }).catch(err => console.log('Failed to cache image:', err));
          }
        });
      }

      event.ports[0].postMessage({ success: true });
    });
  }
});