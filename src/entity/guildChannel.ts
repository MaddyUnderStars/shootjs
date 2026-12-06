import type { Client } from "../client.js";
import type { ApiPublicGuildTextChannel } from "../common/types.js";
import type { ActorMention } from "./actor.js";
import { Channel } from "./channel.js";

export class GuildChannel extends Channel implements Omit<ApiPublicGuildTextChannel, "guild"> {
	private guild_id: ActorMention;

	get guild() {
		return this.client.guilds.get(this.guild_id);
	}

	constructor(opts: ApiPublicGuildTextChannel, client: Client) {
		super(opts, client);

		if (!opts.guild) throw new Error("Need guild to make GuildChannel");

		this.guild_id = opts.guild;
	}
}
