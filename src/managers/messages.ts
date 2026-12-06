import type { Client } from "../client.js";
import type { ApiPublicMessage } from "../common/types.js";
import type { ActorMention } from "../entity/actor.js";
import type { Channel } from "../entity/channel.js";
import { Message } from "../entity/message.js";
import { EntityManager } from "./manager.js";

export class MessageManager extends EntityManager<Message> {
	private channel: Channel;

	constructor(client: Client, channel: Channel) {
		super(client);
		this.channel = channel;
	}

	public resolve = (id: ActorMention) =>
		this.GenericEntityResolver<ApiPublicMessage>(
			"/channel/{channel_id}/messages/{message_id}/",
			Message,
			"id",
			id,
			{ channel_id: this.channel.mention, message_id: id },
		);
}
