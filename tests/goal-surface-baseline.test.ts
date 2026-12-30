
import assert from "node:assert/strict";
import test from "node:test";

import type { ToolDefinition } from "@earendil-works/pi-coding-agent";

import piGoalExtension from "../extensions/goal.ts";
import { ALL_REGISTERED_GOAL_TOOLS } from "../extensions/goal-tool-names.ts";


function createRecordingPi() {
	const registeredTools: string[] = [];
	const registeredCommands: string[] = [];
	const messages: unknown[] = [];

	const pi = {
		registerTool: (def: ToolDefinition) => {
			registeredTools.push(def.name);
		},
		registerCommand: (name: string) => {
			registeredCommands.push(name);
		},
		on: () => {},
		appendEntry: () => {},
		registerMessageRenderer: () => {},
		events: { on: () => () => {}, emit: () => {} },
		sendMessage: (msg: unknown) => {
			messages.push(msg);
		},
		sendUserMessage: () => {},
		getActiveTools: () => ["read", "bash", "edit", "write"],
		setActiveTools: () => {},
		hasUI: false,
	};

	return { pi, registeredTools, registeredCommands, messages };
}


const EXPECTED_REGISTERED_TOOLS = [
	"get_goal",
	"create_goal",
	"update_goal",
	"set_goal_tasks",
	"update_goal_task",
	"goal_question",
	"goal_questionnaire",
	"propose_goal_draft",
] as const;

const EXPECTED_REGISTERED_COMMANDS = [
	"goal",
	"sisyphus",
	"goal-cancel",
	"goal-direct",
	"sisyphus-direct",
	"goal-list",
	"goal-status",
	"goal-refresh",
	"goal-recovery",
	"goal-focus",
	"goal-unfocus",
	"goal-settings",
	"goal-tweak",
	"goal-clear",
	"goal-pause",
	"goal-resume",
] as const;

test("baseline: execution and drafting tools are registered in pinned order", () => {
	const { pi, registeredTools } = createRecordingPi();
	piGoalExtension(pi as never);

	assert.deepEqual(registeredTools, [...EXPECTED_REGISTERED_TOOLS]);
});

test("baseline: exactly 16 slash commands are registered, in pinned order", () => {
	const { pi, registeredCommands } = createRecordingPi();
	piGoalExtension(pi as never);

	assert.deepEqual(registeredCommands, [...EXPECTED_REGISTERED_COMMANDS]);
});

test("baseline: every registered tool name is referenced by goal-tool-names constants", () => {
	const { pi, registeredTools } = createRecordingPi();
	piGoalExtension(pi as never);

	const knownNames = new Set<string>([...ALL_REGISTERED_GOAL_TOOLS]);
	for (const tool of registeredTools) {
		assert.ok(knownNames.has(tool), `registered tool ${tool} is not named in goal-tool-names.ts`);
	}
});
