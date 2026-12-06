import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		dir: "./test",
		testTimeout: 10_000,
		reporters: process.env.GITHUB_ACTIONS ? ["default", "github-actions"] : ["dot"],
	},
});
