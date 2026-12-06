import type { ApiPublicChannel } from "../common/types.js";
import { MessageManager } from "../managers/messages.js";
import { Actor } from "./actor.js";

type MessageSendOptions =
	| string
	| {
			content?: string;
			files?: File[];
	  };

export class Channel extends Actor implements ApiPublicChannel {
	private messageManager = new MessageManager(this.client, this);

	public get messages() {
		return this.messageManager;
	}

	public sendMessage = async (opts: MessageSendOptions) => {
		const nonce = `${Date.now()}`;

		const normalised = {
			nonce,

			content: typeof opts === "string" ? opts : opts.content,
			files:
				typeof opts === "string"
					? []
					: opts.files?.length
						? undefined //TODO: await uploadFiles(opts.files, this)
						: [],
		};

		const { data, error } = await this.client.http.POST("/channel/{channel_id}/messages/", {
			body: normalised,
			params: {
				path: {
					channel_id: this.mention,
				},
			},
		});

		if (error) throw new Error(error.message);

		return data;
	};
}
