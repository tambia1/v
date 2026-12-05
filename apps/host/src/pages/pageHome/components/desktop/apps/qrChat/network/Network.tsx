import { getUniqueId } from "@src/utils/UniqueId";

import { type Message, type Packet, packetSchema, type Person } from "../QrChat.types";
import { decodeCode } from "../QrChat.utils";
import { Connection } from "./Connection";

const HELLO_INTERVAL = 5000;
const PERSON_TIMEOUT = 20000;
const ATTEMPT_TIMEOUT = 15000;
const MAX_SEEN_PACKETS = 5000;

type Props = {
	name: string;
	onPeople: (people: Person[]) => void;
	onMessage: (message: Message) => void;
};

export class Network {
	public readonly id = getUniqueId();

	private name: string;
	private onPeople: Props["onPeople"];
	private onMessage: Props["onMessage"];

	private links = new Map<string, Connection>();
	private attempts = new Map<string, { connection: Connection; time: number }>();
	private people = new Map<string, { name: string; time: number }>();
	private seenPackets = new Set<string>();
	private intervalId: ReturnType<typeof setInterval>;

	constructor({ name, onPeople, onMessage }: Props) {
		this.name = name;
		this.onPeople = onPeople;
		this.onMessage = onMessage;
		this.intervalId = setInterval(() => this.update(), HELLO_INTERVAL);
	}

	public setName(name: string) {
		this.name = name;
		this.sendHello();
	}

	public sendMessage(text: string) {
		const message: Message = { type: "message", id: getUniqueId(), from: this.id, name: this.name, text, time: Date.now() };

		this.send(message);
		this.onMessage(message);
	}

	public isLinked(id: string) {
		return this.links.has(id);
	}

	public addLink(id: string, connection: Connection) {
		this.links.get(id)?.close();
		this.links.set(id, connection);

		connection.onMessage = (data) => this.receive(id, data);
		connection.onClose = () => {
			if (this.links.get(id) === connection) {
				this.links.delete(id);
				this.emitPeople();
			}
		};

		this.sendHello();
		this.emitPeople();
	}

	public close() {
		this.send({ type: "bye", id: getUniqueId(), from: this.id });
		clearInterval(this.intervalId);

		const connections = [...this.links.values(), ...[...this.attempts.values()].map(({ connection }) => connection)];
		this.links.clear();
		this.attempts.clear();

		setTimeout(() => connections.forEach((connection) => connection.close()), 200);
	}

	private update() {
		const now = Date.now();

		this.people.forEach(({ time }, id) => {
			if (now - time > PERSON_TIMEOUT) {
				this.people.delete(id);
				this.emitPeople();
			}
		});

		this.attempts.forEach(({ connection, time }, id) => {
			if (now - time > ATTEMPT_TIMEOUT) {
				connection.close();
				this.attempts.delete(id);
			}
		});

		this.sendHello();
	}

	private sendHello() {
		this.send({ type: "hello", id: getUniqueId(), from: this.id, name: this.name });
	}

	private send(packet: Packet) {
		this.remember(packet.id);
		this.relay(packet);
	}

	private relay(packet: Packet, exceptId?: string) {
		const data = JSON.stringify(packet);

		this.links.forEach((connection, id) => {
			if (id !== exceptId) {
				connection.send(data);
			}
		});
	}

	private remember(packetId: string) {
		this.seenPackets.add(packetId);

		if (this.seenPackets.size > MAX_SEEN_PACKETS) {
			this.seenPackets.delete(this.seenPackets.values().next().value as string);
		}
	}

	private receive(linkId: string, data: string) {
		const packet = this.parse(data);

		if (!packet || packet.from === this.id || this.seenPackets.has(packet.id)) {
			return;
		}

		this.remember(packet.id);

		if (packet.type === "signal" && packet.to === this.id) {
			this.handleSignal(packet.from, packet.code);
			return;
		}

		this.relay(packet, linkId);

		if (packet.type === "hello") {
			this.handleHello(packet.from, packet.name);
		} else if (packet.type === "bye") {
			this.people.delete(packet.from);
			this.emitPeople();
		} else if (packet.type === "message") {
			this.onMessage(packet);
		}
	}

	private parse(data: string) {
		try {
			return packetSchema.parse(JSON.parse(data));
		} catch {
			return null;
		}
	}

	private handleHello(id: string, name: string) {
		const person = this.people.get(id);
		this.people.set(id, { name, time: Date.now() });

		if (person?.name !== name) {
			this.emitPeople();
		}

		if (!person) {
			this.sendHello();
		}

		if (this.id > id && !this.links.has(id) && !this.attempts.has(id)) {
			this.invite(id);
		}
	}

	private async invite(id: string) {
		const connection = this.createAttempt(id);

		try {
			this.sendSignal(id, await connection.createInvite(this.id));
		} catch {
			this.removeAttempt(id, connection);
		}
	}

	private async handleSignal(id: string, text: string) {
		const code = decodeCode(text);

		if (!code || code.id !== id || this.links.has(id)) {
			return;
		}

		const connection = code.type === "invite" ? this.createAttempt(id) : this.attempts.get(id)?.connection;

		if (!connection) {
			return;
		}

		try {
			if (code.type === "invite") {
				this.sendSignal(id, await connection.createReply(this.id, code));
			} else if (connection.isWaitingFor(code)) {
				await connection.acceptReply(code);
			}
		} catch {
			this.removeAttempt(id, connection);
		}
	}

	private sendSignal(to: string, code: string) {
		this.send({ type: "signal", id: getUniqueId(), from: this.id, to, code });
	}

	private createAttempt(id: string) {
		const connection = new Connection();

		connection.onOpen = () => {
			this.attempts.delete(id);
			this.addLink(id, connection);
		};
		connection.onClose = () => this.removeAttempt(id, connection);

		this.attempts.get(id)?.connection.close();
		this.attempts.set(id, { connection, time: Date.now() });

		return connection;
	}

	private removeAttempt(id: string, connection: Connection) {
		connection.close();

		if (this.attempts.get(id)?.connection === connection) {
			this.attempts.delete(id);
		}
	}

	private emitPeople() {
		this.onPeople([...this.people].map(([id, { name }]) => ({ id, name, isDirect: this.links.has(id) })));
	}
}
