# Install & Apply: anthropics/skills

- **Repository:** `anthropics/skills`
- **Official URL:** https://github.com/anthropics/skills
- **Category:** Claude Skills & AI Agent Development
- **Expected role:** Official Anthropic skills collection / examples

## Repository-specific instruction

Inspect the repository for individual skill directories and their SKILL.md files. Select only skills relevant to this website and the current task. Install each selected skill in the skill directory supported by the active coding agent; preserve its folder structure and required supporting files. Do not add the entire collection as an application dependency.

## Required execution workflow

When this Markdown file is attached to an AI coding agent while the website project is open, treat it as an actionable request to inspect, install/integrate, and apply this repository to the **currently open project**. Do not merely summarize the repository.

1. **Verify the source:** open the repository URL, inspect its official README, release/docs, license, package manifests, skill manifests, and installation instructions. Confirm the repository exists and that the current branch/version is appropriate. Never invent a package name, CLI command, config key, or install path.
2. **Identify the artifact type:** decide whether it is an agent skill, reference/index, UI component library, template, desktop app, MCP/CLI developer tool, security standard, scanner, or runtime library. Use the repository-specific guidance above and the official documentation.
3. **Check the project:** identify framework, package manager, current dependencies, agent/skills conventions, and existing equivalent functionality. Check compatibility and avoid duplicate tools.
4. **Install at the correct layer:**
   - Agent skills: place the complete selected skill folder in the project-level skills directory supported by the active agent; preserve `SKILL.md`, references, scripts, and assets.
   - Runtime packages/components: add only documented compatible dependencies or selected components to the current app.
   - CLI/MCP/desktop tools: install/configure as development tooling, not as browser/runtime dependencies.
   - Standards, guides, and curated directories: use as references/checklists; do not pretend the whole repository is an installable package.
   - Templates/examples: extract/adapt only selected patterns; do not replace the existing application.
5. **Apply it:** use its actual instructions and capabilities on the current website task. Prefer small, scoped changes and reuse the project’s existing architecture.
6. **Verify:** run the relevant build, tests, lint, or documented scan. Confirm the integration works and list anything that could not be tested.
7. **Report:** state the exact upstream URL and version/commit if available, artifact type, installed path or package, files changed, how it was applied, verification performed, and any remaining manual steps.

## Project protection rules

- Work in the currently open website project only. Do not modify other projects.
- Preserve the existing brand, content, routes, responsive behavior, components, and working interactions unless the attached task explicitly asks to change them.
- Do not redesign or replace the website with a template. Do not alter mobile/tablet/desktop layouts outside the requested scope.
- Do not overwrite existing agent configuration, package scripts, lockfiles, or design tokens without understanding the impact. Make the smallest compatible change.
- Do not expose, print, commit, or copy secrets. Use environment variables for required credentials and keep them out of Git.
- Do not run destructive commands, production scans, or deploy changes without explicit authorization. Security testing must remain within systems the project owner is authorized to test.
- Respect upstream licenses and attribution requirements. Do not copy assets or code whose license does not permit the intended use.
- If the repository is unavailable, incompatible, unmaintained, unsafe, or only a reference list, do not fake an installation. Explain the blocker and provide the safest applicable use.

## Completion criteria

The task is complete only when you have either (a) installed/configured and applied the resource successfully, with verification evidence, or (b) clearly documented why it cannot/should not be installed and how its useful guidance was applied instead. Never claim success based only on a repository name or link.
