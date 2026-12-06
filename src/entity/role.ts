import type { Client } from "../client.js";
import type { ApiPublicRole } from "../common/types.js";
import type { Permission } from "../generated/v1.js";
import type { ActorMention } from "./actor.js";
import { BaseClass } from "./baseClass.js";

export class Role extends BaseClass implements Omit<ApiPublicRole, "guild"> {
	id: string;
	name: string;
	allow: Permission[];
	deny: Permission[];
	guild_id: ActorMention;
	position: number;

	get guild() {
		return this.client.guilds.resolve(this.guild_id);
	}

	// role member manager?

	constructor(opts: ApiPublicRole, client: Client) {
		super(client);

		this.id = opts.id;
		this.name = opts.name;
		this.allow = opts.allow;
		this.deny = opts.deny;
		this.guild_id = opts.guild;
		this.position = opts.position;
	}
}
