---
name: changelog-entry
description: Write a changelog entry for recent changes in this repo. Use when asked to update the changelog, write release notes, or describe what changed.
---

# Writing a changelog entry

1. Look at the uncommitted changes with `git diff`. If there are none, use the latest commit (`git show HEAD`).
2. Open `CHANGELOG.md`.
3. Add the entry under the `## [Unreleased]` heading. Create that heading at the top if it is missing.
4. Sort each change under one of these subheadings, and only use the ones you need:
   - `### Added` for new features
   - `### Changed` for changes to existing behaviour
   - `### Fixed` for bug fixes
5. Write each bullet for end users, not developers:
   - Start with a verb in the past tense, for example "Added" or "Fixed".
   - Keep it to one line.
   - Don't mention file names, function names or tests.
6. Show the new entry when you are done.
