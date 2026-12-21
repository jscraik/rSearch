import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

const workflow = parse(
	readFileSync(".github/workflows/greptile-review.yml", "utf8"),
);
const [, analyze, report] = workflow.jobs["greptile-review"].steps;

async function runReview(body?: string, override = {}) {
	const outputs: Record<string, string> = {};
	const write = vi.fn();
	const summary = {
		addHeading: vi.fn().mockReturnThis(),
		addRaw: vi.fn().mockReturnThis(),
		write,
	};
	const core = {
		setOutput: (key: string, value: string) => {
			outputs[key] = value;
		},
		summary,
		notice: vi.fn(),
		setFailed: vi.fn(),
	};
	const create = vi.fn();
	const github = {
		rest: { checks: { create }, issues: { listComments: vi.fn() } },
		paginate: vi
			.fn()
			.mockResolvedValue([
				...Array.from({ length: 100 }, () => ({ user: { login: "other" } })),
				...(body ? [{ user: { login: "greptile[bot]" }, body }] : []),
			]),
	};
	const env = {
		HEAD_SHA: "a".repeat(40),
		PR_NUMBER: "88",
		REPO_OWNER: "jscraik",
		REPO_NAME: "rSearch",
		MIN_MERGE_SCORE: analyze.env.MIN_MERGE_SCORE,
	};
	const run = (script: string, vars: object) =>
		runInNewContext(`(async () => { ${script} })()`, {
			core,
			github,
			process: { env: vars },
		});
	await run(analyze.with.script, env);
	await run(report.with.script, {
		...env,
		STATUS: outputs.status,
		FOUND: outputs.found,
		SUMMARY: outputs.summary,
		...override,
	});
	return { create, core, write, github };
}

describe("Greptile review reporting", () => {
	it("keeps a waiting notice on the job without recording a verdict", async () => {
		const { core, create, write } = await runReview();
		expect(core.notice).toHaveBeenCalledWith(
			expect.stringContaining("not reviewed"),
		);
		expect(write).toHaveBeenCalledOnce();
		expect(create).not.toHaveBeenCalled();
		expect(core.setFailed).not.toHaveBeenCalled();
	});

	it.each([
		["Score: 4/5", "success"],
		["Score: 3/5", "failure"],
		["Do not merge", "failure"],
	])("reports %s even beyond the first page", async (body, conclusion) => {
		const { create, core, github } = await runReview(body);
		expect(github.paginate).toHaveBeenCalledOnce();
		expect(github.paginate).toHaveBeenCalledWith(
			github.rest.issues.listComments,
			{ owner: "jscraik", repo: "rSearch", issue_number: 88, per_page: 100 },
		);
		expect(create).toHaveBeenCalledWith(
			expect.objectContaining({
				conclusion,
				head_sha: "a".repeat(40),
				name: "Greptile Review",
			}),
		);
		expect(core.setFailed).toHaveBeenCalledTimes(
			conclusion === "failure" ? 1 : 0,
		);
	});

	it.each([
		{ FOUND: "true" },
		{ STATUS: "" },
		{ STATUS: "success" },
	])("rejects inconsistent outputs %j", async (override) => {
		const { create, core } = await runReview(undefined, override);
		expect(core.setFailed).toHaveBeenCalledOnce();
		expect(create).not.toHaveBeenCalled();
	});
});
