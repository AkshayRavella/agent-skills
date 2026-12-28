# Agent skills

Reusable skills for AI coding agents (Claude Code and similar). Each folder is one
self-contained skill: a `SKILL.md` with YAML frontmatter (`name`, `description`) plus
optional `references/` files the skill points to.

## Skills

| Skill | What it does |
|---|---|
| [liquid-glass-ui](liquid-glass-ui/SKILL.md) | Apple-style liquid glass design system: themeable tokens (monochrome reference theme, swap in any brand accent), glass surfaces, floating dock, motion, loaders, charts, drop-in CSS and React patterns, plus AI processing scenes, agent pipelines, brand loaders and landing-page motion. |
| [document-highlight-viewer](document-highlight-viewer/SKILL.md) | PDF preview that boxes where each extracted field came from: OCR line refs, LLM ref_ids, polygon resolution, /text-index API, React viewer with hover/click sync, page jump and auto-scroll. Backend + frontend code included. |

## Using a skill

Claude Code, available in every project:

```bash
git clone https://github.com/AkshayRavella/agent-skills.git
cp -R agent-skills/liquid-glass-ui ~/.claude/skills/
```

For a single project, copy the folder into `<project>/.claude/skills/` instead.
Other agents: give them the skill's `SKILL.md` (and its `references/`) as context.

## Adding a skill

Create a new top-level folder named after the skill with a `SKILL.md` inside, and add a row to the table above.
