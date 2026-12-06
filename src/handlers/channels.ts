import type { Client } from "../client.js";
import type { ApiPublicDmChannel, ApiPublicGuildTextChannel } from "../common/types.js";
import { DmChannel } from "../entity/dmChannel.js";
import { GuildChannel } from "../entity/guildChannel.js";

export const channelHandlers = (client: Client) => {
	client.gateway.addListener("CHANNEL_CREATE", ({ channel: rawChannel }) => {
		client.emit("CHANNEL_CREATE", makeChannel(rawChannel, client));
	});

	client.gateway.addListener("CHANNEL_DELETE", ({ channel: channelId, guild: guildId }) => {
		let channel: DmChannel | GuildChannel | undefined;
		let guild;
		if (guildId) {
			guild = client.guilds.get(guildId);
			if (!guild) return;

			channel = guild.channels.get(channelId) as GuildChannel;
			guild.channels.delete(channelId);
		} else {
			channel = client.channels.get(channelId) as DmChannel;
			client.channels.delete(channelId);
		}

		if (!channel) return;

		client.emit("CHANNEL_DELETE", channel, guild);
	});

	client.gateway.addListener("CHANNEL_UPDATE", ({ channel: rawChannel }) => {
		client.emit("CHANNEL_UPDATE", makeChannel(rawChannel, client));
	});
};

const makeChannel = (
	rawChannel: ApiPublicDmChannel | ApiPublicGuildTextChannel,
	client: Client,
) => {
	let channel: GuildChannel | DmChannel;

	if ("guild" in rawChannel) {
		channel = new GuildChannel(rawChannel, client);
		if (!rawChannel.guild) throw new Error("Guild channel received without guild ID");

		const guild = client.guilds.get(rawChannel.guild);
		if (!guild) throw new Error("Don't know that guild");

		guild.channels.set(channel.mention, channel);
	} else if ("recipients" in rawChannel) {
		channel = new DmChannel(rawChannel, client);
		client.channels.set(channel.mention, channel);
	} else throw new Error("Unknown channel type");

	return channel;
};
