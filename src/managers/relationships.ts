import type { ApiPrivateRelationship } from "../common/types.js";
import type { ActorMention } from "../entity/actor.js";
import { Relationship } from "../entity/relationship.js";
import { EntityManager } from "./manager.js";

export class RelationshipManager extends EntityManager<Relationship> {
	public resolve = (id: ActorMention) =>
		this.GenericEntityResolver<ApiPrivateRelationship>(
			"/users/{user_id}/relationship/",
			Relationship,
			"user_id",
			id,
			{
				user_id: id,
			},
		);
}
