import type { Client } from "../client.js";
import type { ApiPublicGuild } from "../common/types.js";
import { ChannelManager } from "../managers/channels.js";
import { RoleManager } from "../managers/roles.js";
import { Actor } from "./actor.js";
import { Role } from "./role.js";

export class Guild extends Actor implements Omit<ApiPublicGuild, "channels" | "roles"> {
	channels: ChannelManager;

	roles: RoleManager;

	summary?: string;

	// member manager?

	constructor(opts: ApiPublicGuild, client: Client) {
		super(opts, client);

		this.channels = new ChannelManager(client);
		this.summary = opts.summary;

		this.roles = new RoleManager(this.client);

		for (const rawRole of opts.roles ?? []) {
			this.roles.set(rawRole.id, new Role(rawRole, client));
		}
	}
}
