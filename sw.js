const CACHE_NAME = 'kaix-v6.2-adaptive';
const ASSETS = [
  './',
  './index.html',
  './manifest.json'
  // アイコン画像がある場合は以下のアウトメントを外して有効化してください
  // './icon-192.png',
  // './icon-512.png'
];

// インストール処理：キャッシュを開いてファイルを保存
self.addEventListener('install', (event) => {
  self.skipWaiting(); // 直ちにアクティブ化
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// アクティブ化処理：古いバージョンのキャッシュを削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// フェッチ処理：ネットワーク優先 → 失敗したらキャッシュ
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, response.clone());
            return response;
          });
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
  } else {
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match(event.request))
    );
  }
});
