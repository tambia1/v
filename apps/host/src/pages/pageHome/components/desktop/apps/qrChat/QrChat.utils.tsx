import type { Code } from "./QrChat.types";

const PREFIX = "qrchat1";
const MAX_CANDIDATES = 4;

const patterns = {
	id: /^[\w-]{1,40}$/,
	ice: /^[A-Za-z0-9+/]{4,256}$/,
	fingerprint: /^[0-9A-F]{64}$/,
	address: /^([0-9a-fA-F:.]+|[\w-]+\.local)$/,
};

const hexToBase64 = (hex: string) => btoa(String.fromCharCode(...(hex.match(/../g) ?? []).map((byte) => Number.parseInt(byte, 16))));

const base64ToHex = (base64: string) => [...atob(base64)].map((char) => char.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()).join("");

export const encodeCode = ({ type, id, ref, ufrag, password, fingerprint, candidates }: Code) => {
	const addresses = candidates.map(({ address, port }) => `${address}_${port}`).join(",");

	return [PREFIX, type, id, ref, ufrag, password, hexToBase64(fingerprint), addresses].join("|");
};

export const decodeCode = (text: string): Code | null => {
	const [prefix, type, id, ref, ufrag, password, fingerprintBase64, addresses] = text.split("|");

	if (prefix !== PREFIX || (type !== "invite" && type !== "reply") || !addresses) {
		return null;
	}

	try {
		const fingerprint = base64ToHex(fingerprintBase64);
		const candidates = addresses.split(",").map((value) => {
			const [address, port] = value.split("_");

			return { address, port: Number(port) };
		});

		const isValid =
			patterns.id.test(id) &&
			(ref === "" || patterns.ice.test(ref)) &&
			patterns.ice.test(ufrag) &&
			patterns.ice.test(password) &&
			patterns.fingerprint.test(fingerprint) &&
			candidates.length <= MAX_CANDIDATES &&
			candidates.every(({ address, port }) => patterns.address.test(address) && Number.isInteger(port) && port > 0 && port < 65536);

		return isValid ? { type, id, ref, ufrag, password, fingerprint, candidates } : null;
	} catch {
		return null;
	}
};

export const sdpToCode = (sdp: string, { type, id, ref }: Pick<Code, "type" | "id" | "ref">): Code => {
	const getValue = (name: string) => sdp.match(new RegExp(`^a=${name}:(.+?)\\s*$`, "m"))?.[1] ?? "";

	const candidates = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)]
		.map(([, address, port]) => ({ address, port: Number(port) }))
		.sort((a, b) => Number(a.address.includes(":")) - Number(b.address.includes(":")))
		.slice(0, MAX_CANDIDATES);

	return {
		type,
		id,
		ref,
		ufrag: getValue("ice-ufrag"),
		password: getValue("ice-pwd"),
		fingerprint: getValue("fingerprint")
			.replace(/^sha-256 /i, "")
			.replaceAll(":", "")
			.toUpperCase(),
		candidates,
	};
};

export const codeToSdp = ({ type, ufrag, password, fingerprint, candidates }: Code) => {
	return [
		"v=0",
		"o=- 1 1 IN IP4 127.0.0.1",
		"s=-",
		"t=0 0",
		"a=group:BUNDLE 0",
		"m=application 9 UDP/DTLS/SCTP webrtc-datachannel",
		"c=IN IP4 0.0.0.0",
		`a=ice-ufrag:${ufrag}`,
		`a=ice-pwd:${password}`,
		`a=fingerprint:sha-256 ${fingerprint.match(/../g)?.join(":")}`,
		`a=setup:${type === "invite" ? "actpass" : "active"}`,
		"a=mid:0",
		"a=sctp-port:5000",
		"a=max-message-size:65536",
		...candidates.map(({ address, port }, index) => `a=candidate:${index + 1} 1 udp ${2130706431 - index} ${address} ${port} typ host`),
		"",
	].join("\r\n");
};
