# Release Process

This document outlines the automated release process for @brainwav/rsearch.

## Automated Release Workflows

### 1. Manual Release

Pushing a `vX.Y.Z` tag starts **Release to NPM**. The tag must match the
version in the tagged commit's `package.json`. For an existing unpublished
tag, follow [Release Failed](#release-failed) before dispatching manually.
Dispatch publishes the tagged package immediately after checks pass.

Running the workflow on a branch skips publication. To inspect a package
locally, run `npm run build` and `npm pack --dry-run --ignore-scripts`.

### 2. Auto Release (Conventional Commits)

Pushes to `main` that change `src/**`, `package.json` or `package-lock.json`
trigger Auto Release. It checks commit subjects since the last tag and
selects the largest matching bump. With no tag it checks the last week.

- `feat:` → minor version bump
- `fix:`, `perf:` → patch version bump  
- `feat!:`, `fix!:`, or `BREAKING CHANGE` → major version bump

If no subject matches, Auto Release skips preparation. It also skips
release commits containing `chore: release v` in the latest subject.

## What Happens During Release

1. Auto Release runs type checks, tests and the build.
2. It bumps the package and lockfile versions and updates the changelog.
3. It pushes the release commit and tag together, then dispatches
   `release.yml` on that tag.
4. The publisher checks the version, repeats the quality checks and
   publishes to npm with provenance.

## Conventional Commits

Use these commit message formats for auto-releases:

```bash
feat: add new search filter option
fix: resolve PDF download timeout issue
perf: improve query parsing performance
docs: update API documentation
chore: update dependencies

# Breaking changes
feat!: change CLI argument structure
fix!: remove deprecated --legacy flag
```

## Prerequisites

### GitHub Secrets

Set these secrets in your GitHub repository:

- `NPM_TOKEN`: npm authentication token with publish permissions

### NPM Setup

1. Create npm account and verify email
2. Generate access token: `npm token create --access public`
3. Add token to GitHub secrets as `NPM_TOKEN`

## Changelog Format

The changelog follows [Keep a Changelog](https://keepachangelog.com/) format:

```markdown
## [Unreleased]

### Added
- New features

### Changed  
- Changes to existing functionality

### Fixed
- Bug fixes

## [1.0.0] - 2026-01-05
### Added
- Initial release
```

## Troubleshooting

### Release Failed

1. Check the failed job, remote branch and tag. If the atomic push
   failed because `main` advanced, it sent neither the commit nor the tag.
   A rerun uses the old SHA and fails again. Check for a newer release
   commit, tag or active run before starting another preparation.
   - If the later push touched `src/**`, `package.json` or
     `package-lock.json`, follow its Auto Release run.
   - Other paths do not trigger preparation. Merge the next reviewed
     change to a qualifying path from current `main`. For example, a PR
     correcting package metadata in `package.json` starts a fresh run
     on merge. Leave the version unchanged. The run checks all subjects
     since the last tag, including the original change. If no qualifying
     change is ready, wait. There is no manual preparation trigger.
   - Stop here if no tag landed. For other push failures, retry only
     after fixing the cause and confirming the triggering SHA still
     matches the tip of `main`.
2. If the push landed, avoid another bump. Verify the tag points to the
   release commit directly after the triggering SHA and matches the
   package version. Set `tag` to that verified tag, including the leading
   `v`. Check that no publisher is queued or running.
3. Run `npm view "@brainwav/rsearch@${tag#v}" version`. If it returns the
   version, stop. Retry only after confirming the version is absent.
   A connection or authentication error cannot establish that.
4. If only dispatch failed, retry that job. If preparation stopped after
   the push and before dispatch, run this command from the repository.

```bash
gh workflow run release.yml --ref "$tag"
```

Check the resulting **Release to NPM** run. Confirm that
`npm view "@brainwav/rsearch@${tag#v}" version` now returns the version
from the tag without its leading `v`.

### Changelog Issues

- Run `npm run changelog:update` locally to test
- Verify CHANGELOG.md format matches template
- Check for proper version sections

### NPM Publish Issues

- Verify package name availability
- Check npm token permissions
- Ensure version doesn't already exist
