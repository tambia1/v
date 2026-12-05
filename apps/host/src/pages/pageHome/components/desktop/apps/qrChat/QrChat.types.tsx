import { z } from "zod";

const base = { id: z.string().max(40), from: z.string().max(40) };

export const packetSchema = z.discriminatedUnion("type", [
	z.object({ ...base, type: z.literal("hello"), name: z.string().max(30) }),
	z.object({ ...base, type: z.literal("bye") }),
	z.object({ ...base, type: z.literal("signal"), to: z.string().max(40), code: z.string().max(1000) }),
	z.object({ ...base, type: z.literal("message"), name: z.string().max(30), text: z.string().max(2000), time: z.number() }),
]);

export type Packet = z.infer<typeof packetSchema>;

export type Message = Extract<Packet, { type: "message" }>;

export type Code = {
	type: "invite" | "reply";
	id: string;
	ref: string;
	ufrag: string;
	password: string;
	fingerprint: string;
	candidates: { address: string; port: number }[];
};

export type Person = {
	id: string;
	name: string;
	isDirect: boolean;
};
