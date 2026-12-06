import type { Credentials, InstanceOptions } from "./instance.js";
import type { ActorMention } from "./entity/actor.js";
import { BadTokenError } from "./errors/BadTokenError.js";
import { ChannelManager } from "./managers/channels.js";
import { channelHandlers } from "./handlers/channels.js";
import type { DmChannel } from "./entity/dmChannel.js";
import { EventEmitter } from "eventemitter3";
import { Gateway } from "./gateway/index.js";
import type { Guild } from "./entity/guild.js";
import type { GuildChannel } from "./entity/guildChannel.js";
import { GuildManager } from "./managers/guilds.js";
import { RelationshipManager } from "./managers/relationships.js";
import { UserManager } from "./managers/users.js";
import createFetchClient from "openapi-fetch";
import type { paths } from "./generated/v1.js";
import { readyHandlers } from "./handlers/ready.js";
import { guildHandlers } from "./handlers/guilds.js";
import type { Relationship } from "./entity/relationship.js";
import type { Message } from "./entity/message.js";
import { messageHandlers } from "./handlers/messages.js";
import type { Role } from "./entity/role.js";

type EventTypes = {
	READY: null;

	CHANNEL_CREATE: [GuildChannel | DmChannel];
	CHANNEL_DELETE: [GuildChannel | DmChannel, Guild | undefined];
	CHANNEL_UPDATE: [GuildChannel | DmChannel];

	GUILD_CREATE: [Guild];
	GUILD_UPDATE: [Guild];
	GUILD_DELETE: [Guild];

	RELATIONSHIP_CREATE: [Relationship];
	RELATIONSHIP_UPDATE: [Relationship];
	RELATIONSHIP_DELETE: [Relationship];

	MESSAGE_CREATE: [Message];
	MESSAGE_UPDATE: [Message];
	MESSAGE_DELETE: [Message];

	ROLE_CREATE: [Role];
	ROLE_UPDATE: [Role];
	ROLE_DELETE: [Role];
};

export class Client extends EventEmitter<EventTypes> {
	private gatewayClient: Gateway;
	private httpClient: ReturnType<typeof createFetchClient<paths>>;
	private instance: InstanceOptions;
	private credentials: Credentials;

	private channelManager: ChannelManager;
	private guildManager: GuildManager;
	private userManager: UserManager;
	private relationManager: RelationshipManager;

	private user_id?: string;

	public get http() {
		return this.httpClient;
	}

	public get users() {
		return this.userManager;
	}

	public get user() {
		if (!this.user_id) return undefined;
		return this.userManager.get(this.user_id);
	}

	public get gateway() {
		return this.gatewayClient;
	}

	public get channels() {
		return this.channelManager;
	}

	public get guilds() {
		return this.guildManager;
	}

	public get relationships() {
		return this.relationManager;
	}

	public getAnyChannel = (id: ActorMention) => {
		let ch = this.channels.get(id);
		if (ch) return ch;

		const guild = this.guilds.find((x) => x.channels.has(id));
		return guild?.channels.get(id);
	};

	constructor(instance: InstanceOptions, credentials: Credentials) {
		super();

		this.gatewayClient = new Gateway(instance, credentials);
		this.instance = instance;
		this.credentials = credentials;

		this.httpClient = createFetchClient({
			baseUrl: instance.http.href,
		});

		this.httpClient.use({
			onRequest: ({ request }) => {
				request.headers.set("Authorization", `Bearer ${this.credentials.access}`);
				return request;
			},
			async onResponse({ response }) {
				switch (response.status) {
					case 401: {
						// unauthorised
						const json = await response.json();
						throw new BadTokenError(json.message);
					}
				}
			},
		});

		this.channelManager = new ChannelManager(this);
		this.guildManager = new GuildManager(this);
		this.userManager = new UserManager(this);
		this.relationManager = new RelationshipManager(this);

		readyHandlers(this);
		channelHandlers(this);
		guildHandlers(this);
		messageHandlers(this);
	}

	public login = () => {
		return this.gatewayClient.login();
	};
}
