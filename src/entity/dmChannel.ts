import type { ActorMention } from "./actor.js";
import type { ApiPublicDmChannel } from "../common/types.js";
import { Channel } from "./channel.js";
import type { Client } from "../client.js";

export class DmChannel extends Channel implements Omit<ApiPublicDmChannel, "owner" | "recipients"> {
	owner_id: ActorMention;
	recipient_ids: ActorMention[];

	get owner() {
		return this.client.users.resolve(this.owner_id);
	}

	get recipients() {
		return Promise.all(this.recipient_ids.map((x) => this.client.users.resolve(x)));
	}

	constructor(opts: ApiPublicDmChannel, client: Client) {
		super(opts, client);

		this.owner_id = opts.owner;
		this.recipient_ids = opts.recipients;
	}
}
