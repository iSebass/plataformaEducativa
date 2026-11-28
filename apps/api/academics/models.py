from django.conf import settings
from django.db import models
from django.db.models import Q
from django.utils import timezone


class Institution(models.Model):
    name = models.CharField("nombre", max_length=150)
    short_name = models.SlugField("identificador", unique=True)
    email_domain = models.CharField("dominio de correo", max_length=100, blank=True)

    class Meta:
        verbose_name = "institución"
        verbose_name_plural = "instituciones"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Course(models.Model):
    """Una asignatura. Su contenido vive en content/<slug>/."""

    institution = models.ForeignKey(Institution, on_delete=models.PROTECT, related_name="courses")
    code = models.CharField("código", max_length=30, blank=True)
    name = models.CharField("nombre", max_length=150)
    slug = models.SlugField("identificador", unique=True)
    description = models.TextField("descripción", blank=True)
    is_active = models.BooleanField("activo", default=True)

    class Meta:
        verbose_name = "curso"
        verbose_name_plural = "cursos"
        ordering = ["institution__name", "name"]

    def __str__(self):
        return self.name


class Group(models.Model):
    """Un curso dictado en un periodo: tiene sus propios estudiantes, cronograma y notas."""

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="groups")
    period = models.CharField("periodo", max_length=10, help_text="Por ejemplo: 2027-1")
    number = models.CharField("grupo", max_length=10, default="01")
    schedule = models.TextField("horario", blank=True)
    is_active = models.BooleanField("activo", default=True)
    teachers = models.ManyToManyField(
        settings.AUTH_USER_MODEL, blank=True, related_name="teaching_groups", verbose_name="docentes"
    )

    class Meta:
        verbose_name = "grupo"
        verbose_name_plural = "grupos"
        ordering = ["-period", "course__name", "number"]
        constraints = [
            models.UniqueConstraint(fields=["course", "period", "number"], name="unique_group_per_period")
        ]

    def __str__(self):
        return f"{self.course.name} · {self.period} · G{self.number}"


class Enrollment(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "active", "Activo"
        WITHDRAWN = "withdrawn", "Retirado"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="enrollments")
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="enrollments")
    status = models.CharField("estado", max_length=10, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "matrícula"
        verbose_name_plural = "matrículas"
        constraints = [models.UniqueConstraint(fields=["user", "group"], name="unique_enrollment")]

    def __str__(self):
        return f"{self.user} en {self.group}"


class Resource(models.Model):
    """Registro de una guía, quiz, evaluación o laboratorio escrito en MDX.

    El contenido está en el archivo; aquí solo se guarda lo necesario para
    controlar la publicación y relacionar el seguimiento de estudio.
    """

    class Kind(models.TextChoices):
        GUIDE = "guide", "Guía"
        QUIZ = "quiz", "Quiz"
        EXAM = "exam", "Evaluación"
        LAB = "lab", "Laboratorio"

    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="resources")
    slug = models.SlugField("identificador")
    kind = models.CharField("tipo", max_length=10, choices=Kind.choices, default=Kind.GUIDE)
    title = models.CharField("título", max_length=200)
    unit = models.CharField("unidad", max_length=150, blank=True)
    order = models.PositiveIntegerField("orden", default=0)
    publish_at = models.DateTimeField(
        "publicar desde", null=True, blank=True, help_text="Vacío = visible de inmediato"
    )
    source_path = models.CharField("archivo", max_length=300, blank=True)
    sections = models.JSONField("secciones", default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "recurso"
        verbose_name_plural = "recursos"
        ordering = ["course", "unit", "order", "slug"]
        constraints = [models.UniqueConstraint(fields=["course", "slug"], name="unique_resource_slug")]

    def __str__(self):
        return self.title

    def is_published(self, now=None):
        return self.publish_at is None or self.publish_at <= (now or timezone.now())


def user_can_access_course(user, course):
    if user.is_teacher:
        return True
    return Enrollment.objects.filter(
        user=user, group__course=course, group__is_active=True, status=Enrollment.Status.ACTIVE
    ).exists()


def visible_resources(user, course):
    qs = course.resources.all()
    if not user.is_teacher:
        qs = qs.filter(Q(publish_at__isnull=True) | Q(publish_at__lte=timezone.now()))
    return qs
