const CACHE_NAME = "v";

const register = async () => {
	if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
		return;
	}

	try {
		const { scope } = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/serviceWorker.js`);
		const loadedFiles = performance
			.getEntriesByType("resource")
			.map(({ name }) => name)
			.filter((name) => name.startsWith(`${scope}assets/`));

		const cache = await caches.open(CACHE_NAME);
		await cache.addAll([...new Set([scope, ...loadedFiles])]);
	} catch (error) {
		console.error("Error preparing offline use:", error);
	}
};

export const Offline = {
	register,
};
