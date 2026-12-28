const CACHE_NAME = "v";
const NETWORK_TIMEOUT = 3000;

const fetchAndSave = async (request) => {
	const response = await fetch(request);

	if (response.ok) {
		const cache = await caches.open(CACHE_NAME);
		await cache.put(request, response.clone());
	}

	return response;
};

const getPage = async (request) => {
	const cached = (await caches.match(request, { ignoreSearch: true })) || (await caches.match(self.registration.scope));

	if (!cached) {
		return fetchAndSave(request);
	}

	const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), NETWORK_TIMEOUT));

	return Promise.race([fetchAndSave(request).catch(() => cached), timeout]);
};

const getAsset = async (request) => (await caches.match(request)) || fetchAndSave(request);

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
	const { request } = event;

	if (request.method !== "GET" || request.headers.has("range") || !request.url.startsWith(self.registration.scope)) {
		return;
	}

	if (request.mode === "navigate") {
		event.respondWith(getPage(request));
	} else if (request.url.includes("/assets/")) {
		event.respondWith(getAsset(request));
	}
});
