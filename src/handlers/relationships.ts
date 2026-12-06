import type { Client } from "../client.js";
import { Relationship } from "../entity/relationship.js";

export const relationshipHandlers = (client: Client) => {
	client.gateway.addListener("RELATIONSHIP_CREATE", ({ relationship: rawRel }) => {
		const rel = new Relationship(rawRel, client);
		client.relationships.set(rel.user_id, rel);
		client.emit("RELATIONSHIP_CREATE", rel);
	});

	client.gateway.addListener("RELATIONSHIP_UPDATE", ({ relationship: rawRel }) => {
		const rel = new Relationship(rawRel, client);
		client.relationships.set(rel.user_id, rel);
		client.emit("RELATIONSHIP_UPDATE", rel);
	});

	client.gateway.addListener("RELATIONSHIP_DELETE", ({ user: rawRel }) => {
		const rel = client.relationships.get(rawRel);
		if (!rel) return;

		client.relationships.delete(rel.user_id);
		client.emit("RELATIONSHIP_DELETE", rel);
	});
};
