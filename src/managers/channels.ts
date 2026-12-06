import type { ActorMention } from "../entity/actor.js";
import type { Channel } from "../entity/channel.js";
import { DmChannel } from "../entity/dmChannel.js";
import { GuildChannel } from "../entity/guildChannel.js";
import { EntityManager } from "./manager.js";

export class ChannelManager extends EntityManager<Channel> {
	public async resolve(id: ActorMention): Promise<Channel> {
		const existing = this.get(id);
		if (existing) return existing;

		const { data, error } = await this.client.http.GET("/channel/{channel_id}/", {
			params: {
				path: {
					channel_id: id,
				},
			},
		});

		if (error) throw new Error(error.message);

		// can't use the existing generic handler because we have 2 types
		const channel =
			"recipients" in data
				? new DmChannel(data, this.client)
				: new GuildChannel(data, this.client);

		this.set(channel.mention, channel);

		return channel;
	}

	// create should be on guild?
	// delete should be on the channel?
}
