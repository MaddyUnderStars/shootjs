/**
 * The token we used was rejected, or we did not provide a token.
 */
export class BadTokenError extends Error {
	name = "BadTokenError";
}
