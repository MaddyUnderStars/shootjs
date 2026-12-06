import type { ApiPublicGuild } from "../common/types.js";
import type { ActorMention } from "../entity/actor.js";
import { Guild } from "../entity/guild.js";
import { EntityManager } from "./manager.js";

export class GuildManager extends EntityManager<Guild> {
	public resolve = (id: ActorMention) =>
		this.GenericEntityResolver<ApiPublicGuild>("/guild/{guild_id}/", Guild, "mention", id, {
			guild_id: id,
		});
}
