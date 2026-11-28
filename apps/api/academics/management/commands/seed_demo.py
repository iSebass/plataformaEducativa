import os

from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand

from accounts.models import User
from academics.models import Course, Enrollment, Group, Institution

INSTITUTIONS = [
    ("univalle-tulua", "Universidad del Valle, sede Tuluá", "correounivalle.edu.co"),
    ("uceva", "Unidad Central del Valle del Cauca (UCEVA)", "uceva.edu.co"),
]
COURSES = [
    ("univalle-tulua", "matematica-basica", "Matemática Básica"),
    ("univalle-tulua", "sistemas-embebidos", "Sistemas Embebidos"),
    ("univalle-tulua", "robots-historia-ficcion", "Robots, Historia y Ficción"),
    ("univalle-tulua", "experimentacion-electricidad", "Experimentación a la Electricidad"),
    ("uceva", "microcontroladores-1", "Microcontroladores I"),
    ("uceva", "microcontroladores-2", "Microcontroladores II"),
]


class Command(BaseCommand):
    help = "Crea instituciones, cursos, el administrador y (en desarrollo) un grupo de prueba."

    def handle(self, *args, **options):
        inst = {}
        for short, name, domain in INSTITUTIONS:
            inst[short], _ = Institution.objects.get_or_create(
                short_name=short, defaults={"name": name, "email_domain": domain}
            )
        for short, slug, name in COURSES:
            Course.objects.get_or_create(slug=slug, defaults={"name": name, "institution": inst[short]})
        self.stdout.write(f"{len(INSTITUTIONS)} instituciones y {len(COURSES)} cursos listos.")

        admin_email = os.environ.get("ADMIN_EMAIL")
        admin_password = os.environ.get("ADMIN_PASSWORD")
        if admin_email and admin_password and not User.objects.filter(email=admin_email.lower()).exists():
            User.objects.create_superuser(admin_email, admin_password, first_name="Administrador")
            self.stdout.write(f"Administrador creado: {admin_email}")

        if settings.DEBUG:
            course = Course.objects.get(slug="matematica-basica")
            group, _ = Group.objects.get_or_create(course=course, period="2027-1", number="01")
            student, created = User.objects.get_or_create(
                email="estudiante@demo.local",
                defaults={"first_name": "Estudiante", "last_name": "de Prueba", "student_code": "DEMO001"},
            )
            if created:
                student.set_password(os.environ.get("DEMO_STUDENT_PASSWORD", "demo-portal-2027"))
                student.save()
            Enrollment.objects.get_or_create(user=student, group=group)
            self.stdout.write("Grupo de prueba: Matemática Básica 2027-1 con estudiante@demo.local")

        call_command("sync_content")
