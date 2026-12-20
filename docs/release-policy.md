# Release policy and SemVer

Last updated: 2026-12-20

## Doc requirements

- Audience: Maintainers preparing releases.
- Scope: Versioning rules, release checklist, and security release guidance.
- Non-scope: Changelog content (see `CHANGELOG.md`).
- Doc owner: jscraik.
- Review cadence: Each release.
- Required approvals: 1 maintainer.

## Summary

This project follows Semantic Versioning (SemVer) 2.0.0. Releases are
documented in `CHANGELOG.md`.

## Versioning rules

- MAJOR: breaking changes to CLI behavior, output schemas, or config defaults.
- MINOR: new commands, flags, output fields, or additive behavior changes.
- PATCH: bug fixes, internal refactors, and documentation updates.

## Compatibility guarantees

- JSON output schemas are versioned and additive within a MAJOR version.
- Existing commands and flags remain stable within a MAJOR version.
- Deprecations are announced in `CHANGELOG.md` and removed only in the next MAJOR.

## Pre-releases

- Use pre-release versions such as `1.2.0-beta.1` for user validation.
- Pre-releases are not guaranteed to be stable.

## Release checklist

- Update `CHANGELOG.md` with user-facing changes.
- Run `npm run ci` locally.
- Ensure tests, typecheck, and audit pass in CI.
- For qualifying pushes to `main`, Auto Release bumps both manifests,
  updates the changelog and pushes the release commit and tag together.
  It then dispatches `release.yml` on the tag.
- Follow the [release guide](../.github/release.md) for manual tag pushes
  and recovery. Avoid a second bump if the release tag already exists.

## npm publish checklist

- Inspect `npm pack --dry-run --ignore-scripts` after building. Check that
  the package includes `dist` and `schemas`.
- Confirm **Release to NPM** passed on the matching version tag.
- Set `tag` to that tag and verify that
  `npm view "@brainwav/rsearch@${tag#v}" version` returns the version
  without the leading `v`.

## Security releases

- Security fixes are released as patch versions when possible.
- If a breaking fix is required, release a new MAJOR and document the impact.

## Risks and assumptions

- Assumes maintainers follow SemVer and update `CHANGELOG.md` for every release.
- The publisher needs a clean checkout and valid npm credentials in Actions.
- Security releases may need expedited review. Follow disclosure timelines.

## Acceptance criteria

- [ ] Versioning rules match current release practices.
- [ ] Checklists map to existing scripts and workflows.
- [ ] Security release guidance is present and accurate.
- [ ] Risks and assumptions are explicit.
- [ ] Ownership and cadence are stated.

## Evidence bundle

- Standards mapping: CommonMark structure, release documentation best practices.
- `vale GOVERNANCE.md docs/release-policy.md` passed on 2026-12-20
  with zero errors and zero warnings.
- On 2026-12-20, Codex checked the release checklist against both workflows,
  including the tag dispatch and the publisher's version check.
- Deviations: None.
