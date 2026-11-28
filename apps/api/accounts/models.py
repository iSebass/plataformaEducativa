from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.db.models import Q
from django.utils import timezone


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("El correo es obligatorio")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        extra.setdefault("role", User.Role.ADMIN)
        return self._create_user(email, password, **extra)


class User(AbstractBaseUser, PermissionsMixin):
    """Una persona en la plataforma. Se identifica por su correo."""

    class Role(models.TextChoices):
        ADMIN = "admin", "Administrador"
        TEACHER = "teacher", "Docente"
        STUDENT = "student", "Estudiante"

    email = models.EmailField("correo", unique=True)
    first_name = models.CharField("nombres", max_length=150, blank=True)
    last_name = models.CharField("apellidos", max_length=150, blank=True)
    document_id = models.CharField("documento", max_length=30, blank=True)
    student_code = models.CharField("código estudiantil", max_length=30, blank=True)
    role = models.CharField("rol", max_length=10, choices=Role.choices, default=Role.STUDENT)
    is_active = models.BooleanField("activo", default=True)
    is_staff = models.BooleanField("acceso al administrador", default=False)
    date_joined = models.DateTimeField("fecha de registro", default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = []

    class Meta:
        verbose_name = "usuario"
        verbose_name_plural = "usuarios"
        ordering = ["last_name", "first_name", "email"]
        constraints = [
            models.UniqueConstraint(
                fields=["student_code"],
                condition=~Q(student_code=""),
                name="unique_student_code_when_present",
            )
        ]

    def __str__(self):
        return self.full_name or self.email

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def is_teacher(self):
        return self.is_superuser or self.role in (self.Role.ADMIN, self.Role.TEACHER)
