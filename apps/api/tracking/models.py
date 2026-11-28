from django.conf import settings
from django.db import models


class StudyEvent(models.Model):
    """Una señal enviada por la guía mientras el estudiante la estudia."""

    class Kind(models.TextChoices):
        OPEN = "open", "Abrió"
        HEARTBEAT = "heartbeat", "Sigue activo"
        SECTION = "section", "Vio una sección"
        INTERACT = "interact", "Usó un componente"
        COMPLETE = "complete", "Terminó"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="study_events")
    resource = models.ForeignKey("academics.Resource", on_delete=models.CASCADE, related_name="events")
    kind = models.CharField(max_length=10, choices=Kind.choices)
    section = models.CharField(max_length=120, blank=True)
    seconds = models.PositiveSmallIntegerField(default=0)
    meta = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = "evento de estudio"
        verbose_name_plural = "eventos de estudio"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["resource", "user"])]

    def __str__(self):
        return f"{self.user} · {self.resource} · {self.kind}"
