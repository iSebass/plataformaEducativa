from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from academics.models import Course, Enrollment, Group, Institution, Resource
from tracking.models import StudyEvent


class PortalTests(TestCase):
    def setUp(self):
        inst = Institution.objects.create(name="Univalle", short_name="univalle")
        self.course = Course.objects.create(institution=inst, name="Matemática Básica", slug="matematica-basica")
        self.other = Course.objects.create(institution=inst, name="Otro", slug="otro")
        self.group = Group.objects.create(course=self.course, period="2027-1")
        self.guide = Resource.objects.create(
            course=self.course, slug="mb-log-01", title="Definición", sections=["a", "b"]
        )
        self.student = User.objects.create_user("ana@demo.local", "clave-segura-123", first_name="Ana")
        Enrollment.objects.create(user=self.student, group=self.group)
        self.teacher = User.objects.create_user("profe@demo.local", "clave-segura-123", role=User.Role.TEACHER)
        self.client = APIClient()

    def login(self, email):
        r = self.client.post("/api/auth/login/", {"email": email, "password": "clave-segura-123"}, format="json")
        self.assertEqual(r.status_code, 200, r.content)

    def test_login_y_me(self):
        r = self.client.post("/api/auth/login/", {"email": "ana@demo.local", "password": "mala"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.login("ANA@demo.local")
        self.assertEqual(self.client.get("/api/auth/me/").json()["email"], "ana@demo.local")

    def test_estudiante_ve_solo_sus_cursos(self):
        self.login("ana@demo.local")
        slugs = [c["slug"] for c in self.client.get("/api/courses/").json()]
        self.assertEqual(slugs, ["matematica-basica"])
        self.assertEqual(self.client.get("/api/courses/otro/").status_code, 403)

    def test_registro_de_eventos_y_resumen(self):
        self.login("ana@demo.local")
        payload = {
            "course": "matematica-basica",
            "resource": "mb-log-01",
            "events": [
                {"kind": "open"},
                {"kind": "heartbeat", "seconds": 600},
                {"kind": "section", "section": "a"},
            ],
        }
        r = self.client.post("/api/tracking/events/", payload, format="json")
        self.assertEqual(r.status_code, 201, r.content)
        self.assertEqual(StudyEvent.objects.get(kind="heartbeat").seconds, 60)  # tope por señal

        self.assertEqual(self.client.get("/api/courses/matematica-basica/study-summary/").status_code, 403)
        self.client.logout()
        self.login("profe@demo.local")
        data = self.client.get("/api/courses/matematica-basica/study-summary/").json()
        cell = data["students"][0]["guides"][0]
        self.assertTrue(cell["opened"])
        self.assertEqual(cell["minutes"], 1.0)
        self.assertEqual(cell["progress"], 0.5)

    def test_sin_sesion_no_hay_acceso(self):
        self.assertEqual(self.client.get("/api/courses/").status_code, 403)
