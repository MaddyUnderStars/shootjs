import type { ClientPathsWithMethod } from "openapi-fetch";
import type { Client } from "../client.js";
import type { ActorMention } from "../entity/actor.js";
import type { BaseClass } from "../entity/baseClass.js";

export abstract class EntityManager<T extends BaseClass> extends Map<string, T> {
	protected client: Client;

	constructor(client: Client) {
		super();
		this.client = client;
	}

	public abstract resolve(id: string): Promise<T>;

	public find(predicate: (value: T, index: number) => boolean) {
		return this.values().find(predicate);
	}

	protected GenericEntityResolver = async <D>(
		path: ClientPathsWithMethod<typeof this.client.http, "get">,
		type: new (data: D, client: Client) => T,
		key: keyof T,
		id: ActorMention,
		query: any,
	): Promise<T> => {
		const existing = this.get(id);
		if (existing) return existing;

		const { data, error } = await this.client.http.GET(path, {
			params: {
				path: query,
			},
		});

		if (error) throw new Error(error.message);

		const ret = new type(data, this.client);

		if (typeof ret[key] !== "string") throw new Error("key must be string");

		this.set(ret[key], ret);

		return ret;
	};
}
