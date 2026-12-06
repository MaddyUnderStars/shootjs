import { Client } from "../src/client.js";
import { resolveInstanceOptions } from "../src/instance.js";

void (async () => {
	const instance = await resolveInstanceOptions("https://understars.dev");
	const client = new Client(instance, {
		access: "4244b6109873c819e34dd4f41edc2dbbf7a2b9e945e71bcc03de7f3282612426",
		refresh: "c67c7c241bc7465b563a1a45a998ae465aedd649e918d712f3330a7e5a22a759",
		expiry: new Date(1796542559403),
	});

	client.addListener("READY", () => {
		console.log("ready", client.channels);
	});

	client.login();
})();
