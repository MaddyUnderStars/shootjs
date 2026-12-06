import type { ActorMention } from "../entity/actor.js";
import type { ApiPublicUser } from "../common/types.js";
import { EntityManager } from "./manager.js";
import { PublicUser } from "../entity/publicUser.js";

export class UserManager extends EntityManager<PublicUser> {
	public resolve = (id: ActorMention) =>
		this.GenericEntityResolver<ApiPublicUser>("/users/{user_id}/", PublicUser, "mention", id, {
			user_id: id,
		});
}
