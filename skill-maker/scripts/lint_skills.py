"""Lint personal skills: form, budgets, links, registration in both tools, stray copies.

Usage: python lint_skills.py [skill-name]    (no name = whole library)
Exit code 1 when there is any ERROR.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
HOME = Path.home()
CLAUDE_SKILLS = HOME / ".claude/skills"
GEMINI_CONFIG = HOME / ".gemini/config/skills.json"
PLUGIN_CACHE = HOME / ".claude/plugins/cache"
OTHER_SKILL_DIRS = [
    HOME / ".gemini/skills",
    HOME / ".gemini/config/skills",
    HOME / ".gemini/antigravity/skills",
    HOME / ".agents/skills",
]

MAX_LINES = 150
MAX_DESCRIPTION = 1024
PORTABLE_FIELDS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
CLAUDE_ONLY = re.compile(r"AskUserQuestion|ToolSearch|TodoWrite|\bSkill tool\b|\bAgent tool\b")
IGNORED_IN_COPIES = {".git", "__pycache__", ".skills-hub.json"}

Finding = tuple[str, str]  # (level, message)


def parse_frontmatter(text: str) -> tuple[dict[str, str], list[Finding]]:
    """Read top-level keys. Covers plain, quoted and block values, not all of YAML."""
    match = re.match(r"---\r?\n(.*?)\r?\n---\r?\n", text, re.S)
    if not match:
        return {}, [("ERROR", "SKILL.md has no frontmatter block")]
    fields: dict[str, str] = {}
    findings: list[Finding] = []
    key = ""
    for line in match.group(1).splitlines():
        top = re.match(r"([A-Za-z_-]+):(?:\s+(.*))?$", line)
        if not top:
            fields[key] = f"{fields.get(key, '')} {line.strip()}".strip()
            continue
        key, value = top.group(1), (top.group(2) or "").strip()
        if value[:1] not in ('"', "'", "[", "{", ">", "|") and re.search(r": | #", value):
            findings.append(("ERROR", f"'{key}' has ': ' or ' #' in an unquoted value, invalid YAML"))
        fields[key] = "" if value[:1] in (">", "|") else value.strip("\"'")
    return fields, findings


def check_frontmatter(skill: Path) -> list[Finding]:
    fields, findings = parse_frontmatter((skill / "SKILL.md").read_text(encoding="utf-8"))
    if not fields:
        return findings
    name, description = fields.get("name", ""), fields.get("description", "")
    if name != skill.name:
        findings.append(("ERROR", f"name '{name}' differs from folder '{skill.name}'"))
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name):
        findings.append(("ERROR", f"name '{name}' must be lowercase letters, digits and hyphens"))
    if not description:
        findings.append(("ERROR", "description is missing"))
    elif len(description) > MAX_DESCRIPTION:
        findings.append(("ERROR", f"description is {len(description)} characters, max {MAX_DESCRIPTION}"))
    elif not re.search(r"\bUse (only )?when", description, re.I):
        findings.append(("WARN", "description never says 'Use when'"))
    extra = sorted(set(fields) - PORTABLE_FIELDS)
    if extra:
        findings.append(("WARN", f"Claude-only frontmatter: {', '.join(extra)}"))
    return findings


def broken_references(file: Path, skill: Path) -> list[str]:
    text = re.sub(r"```.*?```", "", file.read_text(encoding="utf-8"), flags=re.S)
    linked = [t.split("#")[0] for t in re.findall(r"\]\(([^)\s]+)\)", text)]
    broken = [t for t in linked if t and ":" not in t and not re.search(r"[<*]", t) and not (file.parent / t).exists()]
    # ponytail: a backticked path counts only if its first folder exists in the skill, so
    # paths about other repos stay quiet. A reference into a wholly missing folder is missed.
    for target in re.findall(r"`([\w.-]+/[\w./-]+\.\w+)`", text):
        if (skill / target.split("/")[0]).is_dir() and not (skill / target).exists():
            broken.append(target)
    return broken


def check_files(skill: Path) -> list[Finding]:
    findings: list[Finding] = []
    for file in sorted(skill.rglob("*.md")):
        text, label = file.read_text(encoding="utf-8"), file.relative_to(skill).as_posix()
        lines = len(text.splitlines())
        if lines > MAX_LINES:
            findings.append(("WARN", f"{label} is {lines} lines, budget {MAX_LINES}"))
        findings += [("ERROR", f"{label} points to missing {t}") for t in broken_references(file, skill)]
        tool = CLAUDE_ONLY.search(text)
        if tool and "Antigravity" not in text:
            findings.append(("WARN", f"{label} names '{tool.group()}' with no Antigravity equivalent"))
    return findings


def gemini_configured(skill: Path) -> bool:
    """True when Antigravity loads the skill, or excludes it by name on purpose."""
    if not GEMINI_CONFIG.exists():
        return False
    for entry in json.loads(GEMINI_CONFIG.read_text(encoding="utf-8")).get("entries", []):
        only, exclude = entry.get("include_only"), entry.get("exclude", [])
        if Path(entry["path"]).expanduser().resolve() == skill.parent.resolve():
            if only is None or skill.name in only or skill.name in exclude:
                return True
    return False


def check_registration(skill: Path) -> list[Finding]:
    findings: list[Finding] = []
    link = CLAUDE_SKILLS / skill.name
    if not CLAUDE_SKILLS.parent.is_dir():
        pass  # Claude Code is not installed
    elif not link.exists():
        findings.append(("ERROR", f"Claude: no junction at {link}"))
    elif link.resolve() != skill.resolve():
        findings.append(("ERROR", f"Claude: {link} is not a link to {skill}"))
    if GEMINI_CONFIG.parents[1].is_dir() and not gemini_configured(skill):
        findings.append(("ERROR", f"Antigravity: {GEMINI_CONFIG} does not cover {skill}"))
    return findings


def digest(folder: Path) -> str:
    total = hashlib.sha256()
    for file in sorted(p for p in folder.rglob("*") if p.is_file()):
        relative = file.relative_to(folder)
        if not IGNORED_IN_COPIES.intersection(relative.parts):
            total.update(relative.as_posix().encode() + file.read_bytes().replace(b"\r\n", b"\n"))
    return total.hexdigest()


def check_copies(skill: Path, in_repo: bool) -> list[Finding]:
    findings: list[Finding] = []
    for folder in OTHER_SKILL_DIRS:
        copy = folder / skill.name
        if not copy.is_dir() or copy.resolve() == skill.resolve():
            continue
        differs = digest(copy) != digest(skill)
        if in_repo:
            findings.append(("ERROR", f"second copy at {copy} ({'different' if differs else 'identical'})"))
        elif differs:
            findings.append(("WARN", f"differs from copy at {copy}"))
    plugins = {p.parts[len(PLUGIN_CACHE.parts) + 1] for p in PLUGIN_CACHE.glob(f"*/*/*/skills/{skill.name}")}
    findings += [("WARN", f"plugin '{p}' has a skill with the same name") for p in sorted(plugins)]
    return findings


def homes() -> list[Path]:
    """This repo, plus every other folder registered with Antigravity."""
    entries = json.loads(GEMINI_CONFIG.read_text(encoding="utf-8")).get("entries", []) if GEMINI_CONFIG.exists() else []
    found = [REPO] + [Path(entry["path"]).expanduser() for entry in entries]
    return list(dict.fromkeys(path.resolve() for path in found if path.is_dir()))


def find_skill(name: str) -> Path:
    return next((home / name for home in homes() if (home / name).is_dir()), REPO / name)


def lint_skill(skill: Path) -> list[Finding]:
    if not (skill / "SKILL.md").is_file():
        return [("ERROR", f"no SKILL.md in {skill}")]
    return check_frontmatter(skill) + check_files(skill) + check_registration(skill) + check_copies(skill, True)


def lint_library() -> dict[str, list[Finding]]:
    results = {p.name: lint_skill(p) for home in homes() for p in sorted(home.iterdir()) if p.is_dir() and p.name[0] != "."}
    for path in sorted(CLAUDE_SKILLS.iterdir()) if CLAUDE_SKILLS.is_dir() else []:
        if path.name in results or path.name[0] == "." or not (path / "SKILL.md").is_file():
            continue
        results[f"{path.name} (not in a skills repo)"] = check_copies(path, False)
    return results


def main(argv: list[str]) -> int:
    results = {argv[0]: lint_skill(find_skill(argv[0]))} if argv else lint_library()
    for name, findings in results.items():
        for level, message in findings:
            print(f"{level:5} {name}: {message}")
    levels = [level for findings in results.values() for level, _ in findings]
    clean = sum(not findings for findings in results.values())
    print(f"{len(results)} skills, {clean} clean, {levels.count('ERROR')} errors, {levels.count('WARN')} warnings")
    return 1 if "ERROR" in levels else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
