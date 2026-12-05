import { describe, expect, it } from "vite-plus/test";

import type { Code } from "./QrChat.types";
import { codeToSdp, decodeCode, encodeCode, sdpToCode } from "./QrChat.utils";

const code: Code = {
	type: "invite",
	id: "1234-5678-9012-3456",
	ref: "",
	ufrag: "aB3+",
	password: "abcdefghijklmnopqrstuv/+",
	fingerprint: "0123456789ABCDEF".repeat(4),
	candidates: [
		{ address: "192.168.1.5", port: 50000 },
		{ address: "fe80::1", port: 50001 },
	],
};

describe("QrChat", () => {
	describe("encodeCode and decodeCode", () => {
		it("should return the same code", () => {
			expect(decodeCode(encodeCode(code))).toEqual(code);
		});

		it("should keep the text short enough for an easy QR code", () => {
			expect(encodeCode(code).length).toBeLessThan(200);
		});

		it("should reject text from other QR codes", () => {
			expect(decodeCode("https://example.com")).toBeNull();
			expect(decodeCode("")).toBeNull();
		});

		it("should reject values that would add lines to the sdp", () => {
			expect(decodeCode(encodeCode({ ...code, ufrag: "aB3+\r\na=evil" }))).toBeNull();
			expect(decodeCode(encodeCode({ ...code, candidates: [{ address: "1.1.1.1\r\na=evil", port: 1 }] }))).toBeNull();
		});

		it("should reject a code without candidates", () => {
			expect(decodeCode(encodeCode({ ...code, candidates: [] }))).toBeNull();
		});
	});

	describe("codeToSdp and sdpToCode", () => {
		it("should return the same code", () => {
			expect(sdpToCode(codeToSdp(code), code)).toEqual(code);
		});

		it("should put IPv4 addresses first and skip tcp", () => {
			const sdp = [
				"a=candidate:1 1 udp 2122260223 fe80::1 50001 typ host generation 0",
				"a=candidate:2 1 tcp 1518280447 192.168.1.5 9 typ host tcptype active",
				"a=candidate:3 1 udp 2122194687 192.168.1.5 50000 typ host generation 0",
			].join("\r\n");

			expect(sdpToCode(sdp, code).candidates).toEqual(code.candidates);
		});
	});
});
