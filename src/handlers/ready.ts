import type { Client } from "../client.js";
import { DmChannel } from "../entity/dmChannel.js";
import { Guild } from "../entity/guild.js";
import { GuildChannel } from "../entity/guildChannel.js";
import { PublicUser } from "../entity/publicUser.js";
import { Relationship } from "../entity/relationship.js";

export const readyHandlers = (client: Client) => {
	client.gateway.addListener("READY", (ready) => {
		for (const rawChannel of ready.channels) {
			const channel = new DmChannel(rawChannel, client);
			client.channels.set(channel.mention, channel);
		}

		for (const rawGuild of ready.guilds) {
			const guild = new Guild(rawGuild, client);
			client.guilds.set(guild.mention, guild);

			for (const rawChannel of rawGuild.channels ?? []) {
				const channel = new GuildChannel({ ...rawChannel, guild: guild.mention }, client);
				guild.channels.set(channel.mention, channel);
			}
		}

		for (const rawRel of ready.relationships) {
			const rel = new Relationship(rawRel, client);
			client.relationships.set(rel.user_id, rel);

			client.users.set(rawRel.user.mention, new PublicUser(rawRel.user, client));
		}

		client.emit("READY");
	});
};
