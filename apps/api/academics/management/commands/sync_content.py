from django.conf import settings
from django.core.management.base import BaseCommand

from academics.content import read_mdx
from academics.models import Course, Resource


class Command(BaseCommand):
    help = "Registra en la base de datos las guías MDX de la carpeta content/."

    def handle(self, *args, **options):
        root = settings.CONTENT_DIR
        if not root.exists():
            self.stderr.write(f"No existe la carpeta de contenido: {root}")
            return
        created = updated = skipped = 0
        for path in sorted(root.rglob("*.mdx")):
            info = read_mdx(path)
            if info is None:
                self.stderr.write(f"Sin frontmatter, se omite: {path}")
                skipped += 1
                continue
            course = Course.objects.filter(slug=info.pop("course")).first()
            if course is None:
                self.stderr.write(f"Curso desconocido en {path}; créalo antes de sincronizar.")
                skipped += 1
                continue
            slug = info.pop("slug")
            _, was_created = Resource.objects.update_or_create(
                course=course,
                slug=slug,
                defaults={**info, "source_path": path.relative_to(root).as_posix()},
            )
            created += was_created
            updated += not was_created
        self.stdout.write(
            self.style.SUCCESS(f"Contenido sincronizado: {created} nuevos, {updated} actualizados, {skipped} omitidos.")
        )
