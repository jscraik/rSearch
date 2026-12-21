import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

const caller = parse(
	readFileSync(".github/workflows/auto-release.yml", "utf8"),
);
const release = parse(readFileSync(".github/workflows/release.yml", "utf8"));

describe("Auto Release", () => {
	it("pushes the version commit and tag together before dispatch", () => {
		const prepare = caller.jobs.prepare;
		expect(prepare.if).toBe(
			"needs.check-changes.outputs.should_release == 'true'",
		);
		const step = prepare.steps.at(-1);
		expect(step.env.VERSION_TYPE).toBe(
			"${{ needs.check-changes.outputs.release_type }}",
		);
		expect(step.run).toContain("--ignore-scripts --no-git-tag-version");
		expect(step.run).toContain(
			'git push --atomic origin HEAD:refs/heads/main "refs/tags/$tag"',
		);
		expect(prepare.outputs.tag).toBe("${{ steps.release.outputs.tag }}");
	});

	it("dispatches the publisher on the new tag", async () => {
		const job = caller.jobs["auto-release"];
		expect(job.needs).toBe("prepare");
		const step = job.steps[0];
		expect(job.permissions).toEqual({ actions: "write" });
		expect(step.env.RELEASE_TAG).toBe("${{ needs.prepare.outputs.tag }}");
		const createWorkflowDispatch = vi.fn();
		const repo = { owner: "jscraik", repo: "rSearch" };
		await runInNewContext(`(async () => { ${step.with.script} })()`, {
			context: { repo },
			github: { rest: { actions: { createWorkflowDispatch } } },
			process: { env: { RELEASE_TAG: "v1.2.3" } },
		});
		expect(createWorkflowDispatch).toHaveBeenCalledWith({
			...repo,
			workflow_id: "release.yml",
			ref: "v1.2.3",
		});
		expect(release.on).toHaveProperty("workflow_dispatch");
	});

	it("limits automatic and manual publication to matching version tags", () => {
		expect(release.on.push.tags).toEqual(["v*.*.*"]);
		const build = release.jobs.build;
		expect(build.if).toBe("startsWith(github.ref, 'refs/tags/v')");
		const commands = build.steps.map((step: { run?: string }) => step.run);
		const verify = commands.indexOf(
			`test "$GITHUB_REF_NAME" = "v$(node -p "require('./package.json').version")"`,
		);
		expect(verify).toBeGreaterThanOrEqual(0);
		expect(
			commands.indexOf("npm publish --access public --provenance"),
		).toBeGreaterThan(verify);
	});
});
