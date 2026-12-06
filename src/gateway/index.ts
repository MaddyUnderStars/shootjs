import type { Credentials, InstanceOptions } from "../instance.js";
import { BadTokenError } from "../errors/BadTokenError.js";
import { CLOSE_CODES } from "../common/closeCodes.js";
import { EventEmitter } from "eventemitter3";
import type { GATEWAY_EVENT } from "../common/send.js";
import type { GATEWAY_SEND_PAYLOAD } from "../common/receive.js";
import { jitter } from "../utils/jitter.js";

type Timeout = ReturnType<typeof setTimeout>;

type EventTypes = {
	SOCKET_OPEN: null;
	SOCKET_CLOSE: [number];
	SOCKET_ERROR: [Event];
	"*": [GATEWAY_EVENT];
} & {
	[E in Exclude<GATEWAY_EVENT["t"], "HEARTBEAT_ACK">]: [Extract<GATEWAY_EVENT, { t: E }>["d"]];
};

export class Gateway extends EventEmitter<EventTypes> {
	private instance: InstanceOptions;
	private credentials: Credentials;
	private socket?: WebSocket;

	private sequence = 0;
	private heartbeatTimeout?: Timeout = undefined;

	private reconnectAttempts = 0;
	private reconnectTimeout?: Timeout = undefined;

	private isReady = false;

	public get ready() {
		return this.isReady;
	}

	constructor(instance: InstanceOptions, credentials: Credentials) {
		super();
		this.instance = instance;
		this.credentials = credentials;
	}

	public login = () => {
		this.socket = new WebSocket(this.instance.gateway);

		this.socket.addEventListener("open", this.onOpen);
		this.socket.addEventListener("close", this.onClose);
		this.socket.addEventListener("error", this.onError);
		this.socket.addEventListener("message", this.onMessage);
	};

	private onOpen = () => {
		this.emit("SOCKET_OPEN");

		this.isReady = false;
		clearTimeout(this.reconnectTimeout);
		this.reconnectTimeout = undefined;

		// TODO: oauth cred refresh

		this.send({
			t: "identify",
			token: this.credentials.access,
		});
	};

	private onMessage = ({ data }: MessageEvent<string>) => {
		const parsed = JSON.parse(data) as GATEWAY_EVENT;

		this.sequence++;

		switch (parsed.t) {
			case "READY": {
				this.reconnectAttempts = 0;
				this.isReady = true;
				this.startHeartbeat();
				break;
			}
			case "HEARTBEAT_ACK": {
				return;
			}
		}

		// @ts-expect-error
		this.emit(parsed.t, parsed.d);
		this.emit("*", parsed);
	};

	private startHeartbeat = () => {
		const heartbeat = () => {
			this.send({
				t: "heartbeat",
				s: this.sequence,
			});

			// roughly every 10 seconds
			const t = 8000 + jitter(2000);
			this.heartbeatTimeout = setTimeout(heartbeat, t);
		};

		heartbeat();
	};

	private onClose = ({ code }: CloseEvent) => {
		clearTimeout(this.heartbeatTimeout);
		this.sequence = 0;

		this.emit("SOCKET_CLOSE", code);

		if (code === CLOSE_CODES.BAD_TOKEN) throw new BadTokenError();

		if (this.reconnectTimeout) return;

		if ("window" in globalThis && "document" in window && window.document.hidden) {
			// if we're in a browser, don't reconnect while it's in the background
			// as we'll just disconnect again

			window.document.addEventListener(
				"visibilitychange",
				() => {
					if (window.document.hidden) return;
					if (!this.instance || !this.credentials) return;

					this.login();
				},
				{ once: true },
			);
			return;
		}

		this.reconnectTimeout = setTimeout(
			() => {
				this.reconnectAttempts++;
				this.reconnectTimeout = undefined;

				this.login();
			},
			1000 * this.reconnectAttempts + jitter(this.reconnectAttempts * 1000),
		);
	};

	private onError = (event: Event) => {
		this.emit("SOCKET_ERROR", event);
	};

	private send = (data: GATEWAY_SEND_PAYLOAD) => {
		if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;

		this.socket.send(JSON.stringify(data));
	};
}
