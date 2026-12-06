import type { Client } from "../client.js";

export class BaseClass {
	constructor(protected client: Client) {}
}
