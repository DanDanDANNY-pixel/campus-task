const CACHE_NAME = "campus-task-v21";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./src/assets/img/cafe-sandwich.svg",
  "./src/assets/img/torneo-voleibol.svg",
  "./src/assets/img/feria-empleo.svg",
  "./src/assets/img/termo-azul.svg",
  "./src/assets/img/calculadora.svg",
  "./src/assets/img/wifi-mantenimiento.svg",
  "./src/assets/css/variables.css",
  "./src/assets/css/styles.css",
  "./src/domain/models/Task.js",
  "./src/domain/repository/TaskRepository.js",
  "./src/domain/services/moderationService.js",
  "./src/domain/services/twoFactorService.js",
  "./src/domain/services/securityLogService.js",
  "./src/domain/usecases/taskUseCases.js",
  "./src/data/local/cacheStorage.js",
  "./src/data/remote/firebaseConfig.js",
  "./src/data/remote/taskApi.js",
  "./src/data/repositories/TaskRepositoryImpl.js",
  "./src/presentation/components/uiKit.js",
  "./src/presentation/navigation/router.js",
  "./src/presentation/viewmodels/AppViewModel.js",
  "./src/presentation/screens/LoginScreen.js",
  "./src/presentation/screens/FeedScreen.js",
  "./src/presentation/screens/CreateTaskScreen.js",
  "./src/presentation/screens/DetailChatScreen.js",
  "./src/presentation/screens/MessagesScreen.js",
  "./src/presentation/screens/ProfileWalletScreen.js",
  "./src/presentation/main.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
