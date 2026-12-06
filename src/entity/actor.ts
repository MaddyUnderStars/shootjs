import type { Client } from "../client.js";
import { BaseClass } from "./baseClass.js";

export type ActorMention = `${string}@${string}`;

export class Actor extends BaseClass {
	mention: ActorMention;
	name: string;

	constructor(opts: { mention: ActorMention; name: string }, client: Client) {
		super(client);

		this.mention = opts.mention;
		this.name = opts.name;
	}
}
