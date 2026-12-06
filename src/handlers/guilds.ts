import type { Client } from "../client.js";
import { Guild } from "../entity/guild.js";

export const guildHandlers = (client: Client) => {
	client.gateway.addListener("GUILD_CREATE", ({ guild: rawGuild }) => {
		const guild = new Guild(rawGuild, client);
		client.guilds.set(guild.mention, guild);
		client.emit("GUILD_CREATE", guild);
	});

	client.gateway.addListener("GUILD_UPDATE", ({ guild: rawGuild }) => {
		const guild = new Guild(rawGuild, client);
		client.guilds.set(guild.mention, guild);
		client.emit("GUILD_UPDATE", guild);
	});

	client.gateway.addListener("GUILD_DELETE", ({ guild: rawGuild }) => {
		const guild = client.guilds.get(rawGuild);
		if (!guild) return;

		client.guilds.delete(guild.mention);
		client.emit("GUILD_UPDATE", guild);
	});
};
