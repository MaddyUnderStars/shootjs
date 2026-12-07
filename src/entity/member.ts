import type { Client } from "../client.js";
import type { ApiPublicMember } from "../common/types.js";
import type { ActorMention } from "./actor.js";
import { BaseClass } from "./baseClass.js";

export class GuildMember extends BaseClass implements Omit<ApiPublicMember, "user" | "roles"> {
	id: string;
	nickname: string;
	user_id: ActorMention;
	role_ids: string[];

	guild_id: ActorMention;

	get user() {
		return this.client.users.resolve(this.user_id);
	}

	get guild() {
		return this.client.guilds.resolve(this.guild_id);
	}

	get roles() {
		return this.guild.then((guild) =>
			Promise.all(this.role_ids.map((x) => guild.roles.resolve(x))),
		);
	}

	constructor(opt: ApiPublicMember, guild_id: ActorMention, client: Client) {
		super(client);

		this.id = opt.id;
		this.nickname = opt.nickname;
		this.user_id = opt.user.mention;
		this.role_ids = opt.roles;

		this.guild_id = guild_id;
	}
}
