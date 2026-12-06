import type { Client } from "../client.js";
import type { ApiPublicAttachment, ApiPublicEmbed, ApiPublicMessage } from "../common/types.js";
import { BaseClass } from "./baseClass.js";

export class Message extends BaseClass implements Omit<ApiPublicMessage, "published" | "updated"> {
	id: string;
	content: string;
	published: Date;
	updated: Date;
	author_id: `${string}@${string}`;
	channel_id: `${string}@${string}`;
	files: ApiPublicAttachment[];
	embeds: ApiPublicEmbed[];

	get channel() {
		return this.client.getAnyChannel(this.channel_id);
	}

	get author() {
		return this.client.users.resolve(this.author_id);
	}

	constructor(opts: ApiPublicMessage, client: Client) {
		super(client);

		this.id = opts.id;
		this.content = opts.content;
		this.published = new Date(opts.published);
		this.updated = new Date(opts.updated);
		this.author_id = opts.author_id;
		this.channel_id = opts.channel_id;
		this.files = opts.files;
		this.embeds = opts.embeds;
	}
}
