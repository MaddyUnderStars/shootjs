import type { Client } from "../client.js";
import { Message } from "../entity/message.js";

export const messageHandlers = (client: Client) => {
	client.gateway.addListener("MESSAGE_CREATE", ({ message: rawMsg }) => {
		const msg = new Message(rawMsg, client);

		const channel = msg.channel;
		if (!channel) return;

		channel.messages.set(msg.id, msg);

		client.emit("MESSAGE_CREATE", msg);
	});

	client.gateway.addListener("MESSAGE_UPDATE", ({ message: rawMsg }) => {
		const channel = client.getAnyChannel(rawMsg.channel_id);
		if (!channel) return;

		const msg = channel.messages.get(rawMsg.id);

		if (!msg) return;

		// TODO: you can't edit messages yet,
		// so the only thing we receive new here is embeds

		if (rawMsg.embeds) msg.embeds = rawMsg.embeds;

		channel.messages.set(msg.id, msg);

		client.emit("MESSAGE_UPDATE", msg);
	});

	client.gateway.addListener("MESSAGE_DELETE", ({ message_id, channel: channel_id }) => {
		const channel = client.getAnyChannel(channel_id);
		if (!channel) return;

		const msg = channel.messages.get(message_id);
		if (!msg) return;

		client.emit("MESSAGE_DELETE", msg);

		channel.messages.delete(msg.id);
	});
};
