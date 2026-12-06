import type { Client } from "../client.js";
import type { ApiPrivateRelationship } from "../common/types.js";
import type { RelationshipType } from "../generated/v1.js";
import type { ActorMention } from "./actor.js";
import { BaseClass } from "./baseClass.js";

export class Relationship extends BaseClass implements Omit<ApiPrivateRelationship, "user"> {
	created: string;
	user_id: ActorMention;
	type: RelationshipType;

	get user() {
		return this.client.users.get(this.user_id);
	}

	constructor(opts: ApiPrivateRelationship, client: Client) {
		super(client);
		this.created = opts.created;
		this.user_id = opts.user.mention;
		this.type = opts.type;
	}
}
