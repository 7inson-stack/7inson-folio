---
trigger: always_on
---

# Active Installed Skills Workflow

For every development, design, debugging, optimization, or implementation task in this project:

1. **Discover & Load Relevant Installed Skills**: Identify which installed Antigravity skills apply (e.g., `ux-motion`, `ui-principles`, `ui-principles-3`, `vibe-ui-libraries`, `unslop-design-tools`, `frontend-design`, `graphify`, `reverse-engineer-anything`) and read their `SKILL.md` instructions before editing.
2. **Understand Existing Code First**: Query `graphify-out/graph.json` when present and inspect the relevant components before making changes.
3. **Apply Skill Rules Directly**: Implement concrete timings, easings, touch-target sizes (`>= 44x44px`), `prefers-reduced-motion` support, and visual stability rules from the loaded skills while preserving existing text, layout, and design identity.
4. **Verify**: Run `npm run lint` (`tsc --noEmit`) and test responsive behavior after changes.
