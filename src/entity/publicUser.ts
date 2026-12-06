import { Actor } from "./actor.js";
import type { ApiPublicUser } from "../common/types.js";
import type { Client } from "../client.js";

export class PublicUser extends Actor implements ApiPublicUser {
	summary: string;
	display_name: string;
	banner?: string;
	avatar?: string;

	constructor(opts: ApiPublicUser, client: Client) {
		super(opts, client);

		this.summary = opts.summary;
		this.display_name = opts.display_name;
		this.avatar = opts.avatar;
		this.banner = opts.banner;
	}
}
