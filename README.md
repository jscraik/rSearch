<!-- markdownlint-disable MD013 MD033 MD041 MD060 -->

<div align="center">
  <img src="./brand/rSearch-brand-logo.png" alt="rSearch Logo" width="200" />
</div>

# rSearch

Search arXiv, fetch paper metadata, and download PDFs from your terminal. Export JSON, Markdown, or URLs for research workflows and AI agents.

## Quickstart

You need **Node.js 22.12.0 or newer** and npm. Run these commands from any directory; the search uses the public arXiv API.

```sh
npm install -g @brainwav/rsearch
rsearch search "cat:cs.AI" --max-results 5
```

**First result:** a `Total results` summary followed by up to five paper IDs and titles. Results depend on the live arXiv catalogue. Use `rsearch --help` to check the installation without making an API request.

Next: [download a PDF](#download-pdfs), [export Markdown or JSON](#export-markdown-or-json-with-extracted-text), or [use robot mode](#robot-mode-for-ai-agents-and-scripts).

![CodeRabbit Pull Request Reviews](https://img.shields.io/coderabbit/prs/github/jscraik/rSearch?utm_source=oss&utm_medium=github&utm_campaign=jscraik%2FrSearch&labelColor=171717&color=FF570A&link=https%3A%2F%2Fcoderabbit.ai&label=CodeRabbit+Reviews)

[![License](https://img.shields.io/badge/license-MIT-informational.svg)](LICENSE)
[![npm](https://img.shields.io/npm/v/@brainwav/rsearch)](https://www.npmjs.com/package/@brainwav/rsearch)
[![CI](https://github.com/jscraik/rSearch/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jscraik/rSearch/actions/workflows/ci.yml)
[![Security Policy](https://img.shields.io/badge/security-policy-informational.svg)](SECURITY.md)
[![Issues](https://img.shields.io/github/issues/jscraik/rSearch)](https://github.com/jscraik/rSearch/issues)

Last updated: 2026-11-24

## Table of contents

- [Quickstart](#quickstart)
- [Common tasks](#common-tasks)
- [Risks and assumptions](#risks-and-assumptions)
- [Troubleshooting](#troubleshooting)
- [Reference](#reference)
- [Contributing](#contributing)
- [Doc requirements](#doc-requirements)
- [Acceptance criteria](#acceptance-criteria)
- [Evidence bundle](#evidence-bundle)

## Prerequisites

- Required: Node.js 22.12.0 or newer, npm
- Optional: Git, a POSIX shell

## Common tasks

### Search arXiv by query

- What you get: titles and IDs (plus URLs in JSON output).
- Steps:

```sh
rsearch search "cat:cs.LG" --max-results 10
```

- Verify: output shows `Total results` and a list of entries.

### Filter search results to entries with license metadata

- What you get: only results that include license metadata in arXiv records.
- Steps:

```sh
rsearch search "cat:cs.AI" --require-license --max-results 10
```

- Verify: summary mentions filtered results when license metadata is missing.

### Fetch metadata by arXiv ID

- What you get: full metadata including abstract, authors, and PDF URL.
- Steps:

```sh
rsearch fetch 2002.00762 --json
```

- Verify: JSON includes `absUrl` and `pdfUrl`.

### Download PDFs

- What you get: a PDF per ID in the output directory.
- Steps:

```sh
rsearch download 2002.00762 --out-dir ./papers
```

- Verify: `./papers/2002.00762.pdf` exists.

### Export Markdown or JSON with extracted text

- What you get: Markdown or JSON output with text extracted from the PDF.
- Steps:

```sh
rsearch download 2002.00762 --format md --out-dir ./papers
rsearch download 2002.00762 --format json --out-dir ./papers
```

- Verify: `./papers/2002.00762.md` or `./papers/2002.00762.json` exists.

### Enforce license metadata on downloads

- What you get: downloads fail if arXiv does not provide license metadata.
- Steps:

```sh
rsearch download 2002.00762 --format json --require-license --out-dir ./papers
```

- Verify: failures are reported with `License metadata missing` when unavailable.

### Keep PDF while exporting text formats

- What you get: both the text export and the PDF.
- Steps:

```sh
rsearch download 2002.00762 --format md --keep-pdf --out-dir ./papers
```

- Verify: both `2002.00762.md` and `2002.00762.pdf` exist.

### Return URLs for agents

- What you get: abstract and PDF URLs per result.
- Steps:

```sh
rsearch urls "cat:cs.AI"
rsearch urls --ids 2002.00762 2101.00001
rsearch urls "cat:cs.AI" --require-license
```

- Verify: each line includes an abs URL and PDF URL.

### Browse categories

- What you get: the arXiv category taxonomy.
- Steps:

```sh
rsearch categories tree
rsearch categories list --group "Computer Science"
```

- Verify: group names and category IDs are listed.

## Robot mode (for AI agents and scripts)

rsearch has a **robot mode** that makes it forgiving and helpful when called by non-human consumers (AI agents, CI scripts, automation tools).

### Activation

Robot mode activates automatically when:

- stdout is not a TTY (piped/redirected output)
- `--robot` flag is passed
- `RSEARCH_ROBOT_MODE=1` environment variable is set

### What robot mode does

1. **Lenient command parsing** — common aliases are auto-corrected:

   | Typed | Corrected to |
   |-------|-------------|
   | `get` | `fetch` |
   | `find` | `search` |
   | `query` | `search` |
   | `pull` | `download` |
   | `info` | `fetch` |
   | `list` | `categories` |

2. **Flag typo correction** — close matches like `--max-result` are auto-corrected to `--max-results`

3. **ID normalization** — arXiv IDs are normalized automatically:
   - `arxiv:2101.00001` → `2101.00001`
   - `https://arxiv.org/abs/2101.00001` → `2101.00001`
   - `https://arxiv.org/pdf/2101.00001` → `2101.00001`

4. **Rich error recovery** — when intent is ambiguous, errors include suggested correct invocations

5. **Correction notes** — the JSON envelope includes a `notes` array documenting any auto-corrections

### Output contract

- All JSON output follows a versioned envelope schema (`arxiv.*.v1`)
- Exit codes: 0 = success, 1 = failure, 2 = usage error, 3 = policy violation, 4 = partial failure
- The `notes` field is optional and only present when corrections were applied

### Example

```sh
rsearch get 2101.00001 --json
# → Corrected to 'fetch'. Response includes:
#   "notes": [{ "kind": "corrected_command", "original": "get", "corrected": "fetch" }]
```

## Risks and assumptions

- Assumes arXiv API availability and that users respect rate limits.
- Assumes users review license metadata before reuse; the CLI does not grant rights.
- PDF text extraction may fail on scanned or complex layouts.
- Output files overwrite only when `--overwrite` is used; verify output paths before running batch downloads.

## Troubleshooting

### Symptom: “Provide a search query” or “Provide arXiv IDs”

Cause:

- Missing positional argument or stdin input.
Fix:

```sh
rsearch search "cat:cs.AI"
rsearch fetch 2002.00762
```

### Symptom: “arXiv API request failed (429/5xx)”

Cause:

- Rate limiting or transient server errors.
Fix:
- Re-run; the CLI already retries with backoff. Lower `--max-results` if needed.

### Symptom: “Failed to fetch taxonomy”

Cause:

- arXiv taxonomy endpoint unavailable or network blocked.
Fix:
- Re-run later or use `--refresh` once connectivity is restored.

## Reference

- Reviews: [Advisory Robin reviews and free-allowance limits](docs/robin-review.md).
- Repo: <https://github.com/jscraik/rSearch.git>
- Commands:
  - `search`, `fetch`, `download`, `urls`, `categories`, `config`, `help`
- Constraints:
  - Default API delay: 3s
  - Retry defaults: max-retries=3, retry-base-delay=500ms (`--no-retry` to disable)
  - `page-size` <= 2000
  - `max-results` <= 30000
- Output schema:
  - `schemas/cli-output.schema.json`
  - `schemas/cli-error.schema.json`
- License use:
  - arXiv content is licensed by the authors. The CLI may expose a license URL when provided, but it does not grant rights. Always verify permitted use on the arXiv abstract page.
- Usage policy:
  - Be courteous to arXiv: include contact info (`--contact`) and keep rate limits conservative (`--rate-limit`).
- Docs:
  - `docs/index.md`
  - `CHANGELOG.md`
  - `SECURITY.md`
  - `SUPPORT.md`
  - `CODE_OF_CONDUCT.md`
  - `CONTRIBUTING.md`
  - `docs/cli-reference.md`
  - `docs/configuration.md`
  - `docs/release-policy.md`
  - `docs/troubleshooting.md`
  - `docs/faq.md`
- `docs/roadmap.md`
- `docs/ADR-001-architecture.md`

## Contributing

To work on the CLI, start in a new checkout:

```sh
git clone https://github.com/jscraik/rSearch.git
cd rSearch
npm ci
npm run lint:types
npm test
npm run build
node dist/cli.js --help
```

The last command prints the CLI help from your checkout. For additional contribution guidance, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Doc requirements

- Audience: Developers and researchers using the CLI to search, fetch, and download arXiv papers.
- Scope: Installation, core commands, verification steps, and usage constraints.
- Non-scope: Contribution workflow, security reporting, and internal architecture (see `CONTRIBUTING.md`, `SECURITY.md`, `docs/ADR-001-architecture.md`).
- Doc owner: jscraik.
- Review cadence: Each release.
- Required approvals: 1 maintainer.

## Acceptance criteria

- [ ] Doc requirements reflect current CLI scope and ownership.
- [ ] Examples match available commands and scripts in this repo.
- [ ] License and usage policy notes are present and accurate.
- [ ] Risks and assumptions are explicit and up to date.
- [ ] Links resolve to existing files or URLs.

## Evidence bundle

The following is the historical documentation review record from 2026-01-07. Validation of later changes belongs with each change's review evidence.

- Standards mapping: CommonMark structure, accessibility (descriptive links), security/privacy guidance for license usage.
- Brand compliance: Documentation signature added; assets present in `brand/`.
- Automated checks: vale run on 2026-01-07 (0 errors, 0 warnings).
- Review artifact: Self-review completed on 2026-01-07.
- Deviations: None.

---

<img
  src="./brand/brand-mark.webp"
  srcset="./brand/brand-mark.webp 1x, ./brand/brand-mark@2x.webp 2x"
  alt="brAInwav"
  height="28"
  align="left"
/>

<br clear="left" />

**brAInwav**  
_from demo to duty_

The following managed workflow is for the maintainer's configured workstation. Its absolute paths refer to that environment; public contributors should start with [Contributing](#contributing) above. Maintainer verification and PR requirements still apply before merge.

<!-- AGENT-FIRST-WORKFLOW:START -->
## Agent-first workflow

When a task explicitly selects the scaffold convention, create or update the
implementation plan using the `.agent/PLANS.md` contract and validate its graph:

```bash
python3 /Users/jamiecraik/.codex/scripts/plan-graph-lint.py .agent/PLANS.md
```

Run project verification from the repository root:

```bash
bash scripts/verify-work.sh --fast --all
```

This repository-owned runner checks preflight, project-local governance, lint,
typecheck and the full test suite. A global Configs verifier result does not
verify rSearch. See [AGENTS.md](./AGENTS.md) for the command's scope.

For a selected scaffold task, follow the global scaffold policy:

- `/Users/jamiecraik/.codex/instructions/agent-first-scaffold-spec.md`
<!-- AGENT-FIRST-WORKFLOW:END -->

## Distribution

Official installation instructions are maintained in this repository only.

Third-party indexes or mirrors may list this project, but they are not affiliated with, endorsed by, or maintained by this project unless explicitly stated here.
