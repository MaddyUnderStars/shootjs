import type { NodeInfo } from "@shootpub/activitypub-types/nodeinfo";
import type { DOMParser as XMLDom } from "@xmldom/xmldom";

export type Credentials = {
	access: string;
	refresh: string;
	expiry: Date;
};

export type InstanceOptions = {
	http: URL;
	gateway: URL;
};

export const resolveInstanceOptions = async (wellknown: string | URL, signal?: AbortSignal) => {
	const url = ensureScheme(wellknown);
	if (!url) throw new Error("Invalid URL");

	// Try the provided url first
	try {
		return makeInstanceOptions(await resolveNodeInfo(url, signal));
	} catch {
		// intentionally empty
	}

	try {
		const hostmeta = await resolveHostmeta(url, signal);
		return makeInstanceOptions(await resolveNodeInfo(hostmeta, signal));
	} catch {
		// intentionally empty
	}

	throw new Error("Failed to resolve instance");
};

const makeInstanceOptions = (info: NodeInfo): InstanceOptions => {
	const metadata = info.metadata;

	if (!("shoot" in metadata) || typeof metadata.shoot !== "object" || !metadata.shoot)
		throw new Error("This doesn't appear to be a Shoot instance");

	const shoot = metadata.shoot;

	if (
		!("gateway" in shoot) ||
		!("http" in shoot) ||
		typeof shoot.gateway !== "string" ||
		typeof shoot.http !== "string"
	)
		throw new Error("Invalid Shoot metadata options");

	const http = new URL(shoot.http);
	const gateway = new URL(shoot.gateway);

	if (gateway.protocol !== "ws:" && gateway.protocol !== "wss:")
		throw new Error("Gateway must be a websocket");

	return {
		http,
		gateway,
	};
};

export const resolveNodeInfo = async (url: URL, signal?: AbortSignal): Promise<NodeInfo> => {
	let json = await fetch(new URL(".well-known/nodeinfo", url), { signal }).then((x) => x.json());

	// this is our nodeinfo doc
	if ("version" in json && !("links" in json)) return json;

	// if we have links, then go there
	const link = new URL(json.links[0].href);

	if (link.origin !== url.origin) throw new Error("Different origin on nodeinfo link[0]?");

	return await fetch(link, { signal }).then((x) => x.json());
};

export const resolveHostmeta = async (url: URL, signal?: AbortSignal) => {
	const endpoint = new URL("/.well-known/host-meta", url);

	const res = await fetch(endpoint, { signal });
	const text = await res.text();

	return await resolveHostmetaDocument(text);
};

const resolveHostmetaDocument = async (text: string) => {
	const inner = (parser: DOMParser | XMLDom) => {
		const doc = parser.parseFromString(text, "text/xml");

		const template = doc
			.getElementsByTagName("XRD")?.[0]
			?.getElementsByTagName("Link")?.[0]
			?.getAttribute("template");

		if (!template)
			throw new Error("Could not resolve host-meta, 'XRD Link[template]' did not exist");

		return new URL(new URL(template).origin);
	};

	if ("window" in globalThis && "DOMParser" in window) {
		const parser = new DOMParser();
		return inner(parser);
	}

	try {
		const { DOMParser: XMLDom } = await import("@xmldom/xmldom");
		return inner(new XMLDom());
	} catch {
		// @xmldom wasn't available
	}

	throw new Error(
		"Could not resolve host-meta, no XML parser available. Install `@xmldom/xmldom` on Node",
	);
};

const ensureScheme = (url: string | URL) => {
	if (url instanceof URL) return url;

	if (!url.startsWith("https://") && !url.startsWith("http://")) url = `https://${url}`;

	return URL.parse(url);
};
