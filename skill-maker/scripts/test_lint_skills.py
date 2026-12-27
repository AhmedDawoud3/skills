"""Self-check for lint_skills.py. Run: python test_lint_skills.py"""

import json
import tempfile
from pathlib import Path

import lint_skills as lint


def make_skill(root: Path, name: str, text: str) -> Path:
    skill = root / name
    skill.mkdir(parents=True)
    (skill / "SKILL.md").write_text(text, encoding="utf-8")
    return skill


def messages(findings: list[lint.Finding], level: str) -> str:
    return "\n".join(message for found, message in findings if found == level)


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        repo, claude, gemini = root / "repo", root / "claude", root / "gemini"
        lint.CLAUDE_SKILLS, lint.OTHER_SKILL_DIRS, lint.PLUGIN_CACHE = claude, [gemini], root / "plugins"
        work = root / "work"
        lint.REPO, lint.GEMINI_CONFIG = repo, root / "config/skills.json"
        lint.GEMINI_CONFIG.parent.mkdir()
        lint.GEMINI_CONFIG.write_text(json.dumps({"entries": [{"path": str(repo), "include_only": ["good"], "exclude": ["claude-only"]}, {"path": str(work)}]}), "utf-8")

        good = make_skill(repo, "good", "---\nname: good\ndescription: Use when testing.\n---\nSee `core/a.md`.\n")
        (good / "core").mkdir()
        (good / "core/a.md").write_text("fine\n", encoding="utf-8")
        assert lint.check_frontmatter(good) + lint.check_files(good) + lint.check_copies(good, True) == []
        assert lint.gemini_configured(good) and lint.gemini_configured(repo / "claude-only")
        assert "no junction" in messages(lint.check_registration(good), "ERROR")

        bad = make_skill(
            repo, "bad", "---\nname: Other\ndescription: Does things: many\nmodel: x\n---\nAskUserQuestion [x](gone.md)\n" + "a\n" * 200
        )
        make_skill(gemini, "bad", "old version")
        make_skill(claude, "bad", "a real folder, not a link")
        found = lint.lint_skill(bad)
        errors, warnings = messages(found, "ERROR"), messages(found, "WARN")
        for expected in ("invalid YAML", "differs from folder", "missing gone.md", "is not a link", "does not cover", "second copy"):
            assert expected in errors, expected
        for expected in ("Use when", "Claude-only frontmatter: model", "budget 150", "AskUserQuestion"):
            assert expected in warnings, expected

        make_skill(work, "private", "---\nname: private\ndescription: Use when testing.\n---\n")
        assert lint.find_skill("private") == (work / "private").resolve()
        assert {"good", "bad", "private"} <= set(lint.lint_library())

        folded, _ = lint.parse_frontmatter("---\nname: a\ndescription: >\n  Use when\n  folded.\n---\n")
        assert folded["description"] == "Use when folded."
    print("ok")


if __name__ == "__main__":
    main()
