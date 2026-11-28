"""Lectura del frontmatter de las guías MDX para registrarlas como recursos."""
import re
from datetime import date, datetime, time
from pathlib import Path

import yaml
from django.utils import timezone
from django.utils.text import slugify

FRONTMATTER = re.compile(r"\A---\s*\n(.*?)\n---\s*\n", re.S)
HEADING = re.compile(r"^##\s+(.+?)\s*$", re.M)
KINDS = {"guia": "guide", "quiz": "quiz", "evaluacion": "exam", "laboratorio": "lab"}


def section_id(text):
    """Mismo algoritmo que sectionId() en apps/web/src/lib/sections.ts."""
    return slugify(text)


def parse_publish(value):
    if value in (None, ""):
        return None
    if isinstance(value, datetime):
        dt = value
    elif isinstance(value, date):
        dt = datetime.combine(value, time(0, 0))
    else:
        dt = datetime.fromisoformat(str(value))
    return timezone.make_aware(dt) if timezone.is_naive(dt) else dt


def read_mdx(path: Path):
    text = path.read_text(encoding="utf-8")
    match = FRONTMATTER.match(text)
    if not match:
        return None
    meta = yaml.safe_load(match.group(1)) or {}
    body = text[match.end():]
    # Quita los bloques de código para no confundir sus "##" con títulos.
    body = re.sub(r"```.*?```", "", body, flags=re.S)
    sections = [section_id(h) for h in HEADING.findall(body)]
    return {
        "slug": str(meta["id"]),
        "course": str(meta["curso"]),
        "kind": KINDS.get(str(meta.get("tipo", "guia")), "guide"),
        "title": str(meta.get("titulo", meta["id"])),
        "unit": str(meta.get("unidad", "")),
        "order": int(meta.get("orden", 0)),
        "publish_at": parse_publish(meta.get("publicar")),
        "sections": [s for s in sections if s],
    }
