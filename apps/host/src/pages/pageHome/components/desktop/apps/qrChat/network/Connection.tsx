import type { Code } from "../QrChat.types";
import { codeToSdp, encodeCode, sdpToCode } from "../QrChat.utils";

const GATHERING_TIMEOUT = 2000;

export class Connection {
	public onOpen?: () => void;
	public onClose?: () => void;
	public onMessage?: (data: string) => void;

	private peer = new RTCPeerConnection();
	private channel = this.peer.createDataChannel("chat", { negotiated: true, id: 0 });
	private ufrag = "";
	private isClosed = false;

	constructor() {
		this.channel.onopen = () => this.onOpen?.();
		this.channel.onmessage = (event) => this.onMessage?.(event.data);
		this.channel.onclose = () => this.handleClose();
		this.peer.onconnectionstatechange = () => {
			if (this.peer.connectionState === "failed") {
				this.handleClose();
			}
		};
	}

	public async createInvite(id: string) {
		await this.peer.setLocalDescription(await this.peer.createOffer());

		return this.getCode({ type: "invite", id, ref: "" });
	}

	public async createReply(id: string, invite: Code) {
		await this.peer.setRemoteDescription({ type: "offer", sdp: codeToSdp(invite) });
		await this.peer.setLocalDescription(await this.peer.createAnswer());

		return this.getCode({ type: "reply", id, ref: invite.ufrag });
	}

	public async acceptReply(reply: Code) {
		await this.peer.setRemoteDescription({ type: "answer", sdp: codeToSdp(reply) });
	}

	public isWaitingFor(reply: Code) {
		return this.peer.signalingState === "have-local-offer" && this.ufrag === reply.ref;
	}

	public send(data: string) {
		if (this.channel.readyState === "open") {
			this.channel.send(data);
		}
	}

	public close() {
		this.isClosed = true;
		this.peer.close();
	}

	private handleClose() {
		if (!this.isClosed) {
			this.close();
			this.onClose?.();
		}
	}

	private async getCode(props: Pick<Code, "type" | "id" | "ref">) {
		await this.waitForCandidates();

		const code = sdpToCode(this.peer.localDescription?.sdp ?? "", props);
		this.ufrag = code.ufrag;

		return encodeCode(code);
	}

	private waitForCandidates() {
		return new Promise<void>((resolve) => {
			if (this.peer.iceGatheringState === "complete") {
				resolve();
				return;
			}

			const timeoutId = setTimeout(resolve, GATHERING_TIMEOUT);

			this.peer.onicegatheringstatechange = () => {
				if (this.peer.iceGatheringState === "complete") {
					clearTimeout(timeoutId);
					resolve();
				}
			};
		});
	}
}
