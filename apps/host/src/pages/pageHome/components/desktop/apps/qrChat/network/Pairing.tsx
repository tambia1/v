import { decodeCode } from "../QrChat.utils";
import { Connection } from "./Connection";
import type { Network } from "./Network";

type Props = {
	network: Network;
	onCode: (code: string) => void;
	onConnected: (id: string) => void;
};

export class Pairing {
	private network: Network;
	private onCode: Props["onCode"];
	private onConnected: Props["onConnected"];

	private connection?: Connection;
	private repliedTo = "";

	constructor({ network, onCode, onConnected }: Props) {
		this.network = network;
		this.onCode = onCode;
		this.onConnected = onConnected;
	}

	public async start() {
		const connection = this.createConnection();
		this.repliedTo = "";

		await this.show(connection, () => connection.createInvite(this.network.id));
	}

	public async scan(text: string) {
		const code = decodeCode(text);

		if (!code || code.id === this.network.id) {
			return;
		}

		if (code.type === "reply") {
			const connection = this.connection;

			if (connection?.isWaitingFor(code)) {
				connection.onOpen = () => this.finish(code.id, connection);
				await connection.acceptReply(code).catch(() => this.start());
			}

			return;
		}

		if (this.network.isLinked(code.id)) {
			this.stop();
			this.onConnected(code.id);
			return;
		}

		if (this.network.id < code.id && this.repliedTo !== code.ufrag) {
			const connection = this.createConnection();
			this.repliedTo = code.ufrag;
			connection.onOpen = () => this.finish(code.id, connection);

			await this.show(connection, () => connection.createReply(this.network.id, code));
		}
	}

	public stop() {
		this.connection?.close();
		this.connection = undefined;
	}

	private createConnection() {
		this.stop();

		const connection = new Connection();
		connection.onClose = () => {
			if (this.connection === connection) {
				this.start();
			}
		};
		this.connection = connection;

		return connection;
	}

	private async show(connection: Connection, createCode: () => Promise<string>) {
		try {
			const code = await createCode();

			if (this.connection === connection) {
				this.onCode(code);
			}
		} catch {
			this.repliedTo = "";
		}
	}

	private finish(id: string, connection: Connection) {
		this.connection = undefined;
		this.network.addLink(id, connection);
		this.onConnected(id);
	}
}
