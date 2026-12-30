
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const here = path.dirname(fileURLToPath(import.meta.url));
const extensionsDir = path.join(here, "..", "extensions");

const IMPLEMENTATION_MODULES = [
	"goal.ts",
	"goal-state.ts",
	"goal-tools.ts",
	"goal-commands.ts",
	"goal-events.ts",
	"goal-widget.ts",
	"goal-format.ts",
];

const implementationSources = IMPLEMENTATION_MODULES.map((name) =>
	readFileSync(path.join(extensionsDir, name), "utf8"),
).join("\n");

const FORBIDDEN_CALL_SITES = [
	"writeActiveGoalFile(",
	"archiveGoalFile(",
	"atomicWriteGoalFile(",
	"appendGoalEvent(",
	"ensureDirectory(",
	"safeUnlinkGoalFile(",
];

describe("goal mutation boundary", () => {
	it("routes every goal-file write and ledger append through GoalService", () => {
		const hits = FORBIDDEN_CALL_SITES.filter((primitive) => implementationSources.includes(primitive));
		assert.deepEqual(hits, [], `implementation modules must not call mutation primitives directly; found: ${hits.join(", ")}`);
	});

});
