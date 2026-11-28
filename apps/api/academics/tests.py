import tempfile
from pathlib import Path

from django.core.management import call_command
from django.test import TestCase, override_settings

from academics.models import Course, Institution, Resource

GUIDE = """---
id: mb-log-01
titulo: Definición de logaritmo
curso: matematica-basica
unidad: Logaritmos
orden: 1
publicar: 2027-02-10
---

## Qué es un logaritmo

Texto.

```markdown
## Esto no es un título
```

## Ejemplos resueltos
"""


class SyncContentTests(TestCase):
    def test_registra_guias_y_secciones(self):
        inst = Institution.objects.create(name="Univalle", short_name="univalle")
        Course.objects.create(institution=inst, name="Matemática Básica", slug="matematica-basica")
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "guia.mdx").write_text(GUIDE, encoding="utf-8")
            with override_settings(CONTENT_DIR=Path(tmp)):
                call_command("sync_content", stdout=open("/dev/null", "w"))
        r = Resource.objects.get(slug="mb-log-01")
        self.assertEqual(r.sections, ["que-es-un-logaritmo", "ejemplos-resueltos"])
        self.assertEqual(r.publish_at.date().isoformat(), "2027-02-10")
