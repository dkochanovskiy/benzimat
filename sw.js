const CACHE_NAME = 'benzimat-v1'; // Меняйте версию при обновлении
const urlsToCache = [
    '/',
    '/index.html',
    '/manifest.json',
    'https://api-maps.yandex.ru/2.1/?apikey=b85f7b92-e943-4cee-85fa-ef6f617eecb7&lang=ru_RU'
];

self.addEventListener('install', event => {
    console.log('📦 Установка Service Worker');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('activate', event => {
    console.log('⚡ Активация Service Worker');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('🗑️ Удаление старого кэша:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            // Немедленно активируем новый Service Worker
            return self.clients.claim();
        })
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});

// Слушаем сообщения от клиента
self.addEventListener('message', event => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});