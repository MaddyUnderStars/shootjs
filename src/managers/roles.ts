import type { ApiPublicRole } from "../common/types.js";
import { Role } from "../entity/role.js";
import { EntityManager } from "./manager.js";

export class RoleManager extends EntityManager<Role> {
	public resolve = (id: string) =>
		this.GenericEntityResolver<ApiPublicRole>("/role/{role_id}/", Role, "id", id, {
			role_id: id,
		});
}
