const CACHE_NAME = 'benzimat-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  'https://api-maps.yandex.ru/2.1/?apikey=b85f7b92-e943-4cee-85fa-ef6f617eecb7&lang=ru_RU'
];

// Установка service worker и кэширование ресурсов
self.addEventListener('install', event => {
  console.log('📦 Service Worker устанавливается...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Ресурсы кэшированы');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.error('❌ Ошибка кэширования:', error);
      })
  );
});

// Активация и очистка старого кэша
self.addEventListener('activate', event => {
  console.log('⚡ Service Worker активирован');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Удаляем старый кэш:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Стратегия кэширования: сначала кэш, потом сеть
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Возвращаем из кэша, если есть
        if (response) {
          return response;
        }
        
        // Иначе грузим из сети
        return fetch(event.request)
          .then(response => {
            // Проверяем валидность ответа
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Кэшируем новый ресурс
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          })
          .catch(error => {
            console.log('❌ Ошибка загрузки:', event.request.url, error);
            // Можно вернуть офлайн-страницу
          });
      })
  );
});

// Обработка офлайн-режима
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});