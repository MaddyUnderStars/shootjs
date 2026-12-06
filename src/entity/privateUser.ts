import type { Client } from "../client.js";
import type { ApiPrivateUser } from "../common/types.js";
import { PublicUser } from "./publicUser.js";

export class PrivateUser extends PublicUser implements ApiPrivateUser {
	email: string;

	constructor(opts: ApiPrivateUser, client: Client) {
		super(opts, client);
		this.email = opts.email;
	}
}
