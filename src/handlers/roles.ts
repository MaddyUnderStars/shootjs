import type { Client } from "../client.js";
import { Role } from "../entity/role.js";

export const roleHandlers = (client: Client) => {
	client.gateway.addListener("ROLE_CREATE", ({ role: rawRole }) => {
		const guild = client.guilds.get(rawRole.guild);
		if (!guild) return;

		const role = new Role(rawRole, client);
		guild.roles.set(role.id, role);

		client.emit("ROLE_CREATE", role);
	});

	client.gateway.addListener("ROLE_UPDATE", ({ role: rawRole }) => {
		const guild = client.guilds.get(rawRole.guild);
		if (!guild) return;

		const role = new Role(rawRole, client);
		guild.roles.set(role.id, role);

		client.emit("ROLE_CREATE", role);
	});

	client.gateway.addListener("ROLE_DELETE", ({ role_id, guild_id }) => {
		const guild = client.guilds.get(guild_id);
		if (!guild) return;

		const role = guild.roles.get(role_id);
		if (!role) return;
		client.emit("ROLE_DELETE", role);

		guild.roles.delete(role_id);
	});
};
