from django.db.models import Count, Max, Min, Q, Sum
from rest_framework import serializers, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from academics.models import Enrollment, Resource, visible_resources
from academics.views import get_course_for

from .models import StudyEvent

MAX_HEARTBEAT_SECONDS = 60


class EventSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=StudyEvent.Kind.choices)
    section = serializers.CharField(max_length=120, required=False, allow_blank=True, default="")
    seconds = serializers.IntegerField(min_value=0, required=False, default=0)
    meta = serializers.DictField(required=False, default=dict)


class BatchSerializer(serializers.Serializer):
    course = serializers.SlugField()
    resource = serializers.SlugField()
    events = EventSerializer(many=True, allow_empty=False, max_length=50)


class EventBatchView(APIView):
    """Recibe las señales de una guía. Los docentes navegan sin dejar rastro."""

    def post(self, request):
        data = BatchSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        course = get_course_for(request.user, data.validated_data["course"])
        resource = visible_resources(request.user, course).filter(slug=data.validated_data["resource"]).first()
        if resource is None:
            raise NotFound("Recurso no disponible.")
        if request.user.is_teacher:
            return Response({"stored": 0}, status=status.HTTP_202_ACCEPTED)
        events = [
            StudyEvent(
                user=request.user,
                resource=resource,
                kind=e["kind"],
                section=e["section"],
                seconds=min(e["seconds"], MAX_HEARTBEAT_SECONDS),
                meta=e["meta"],
            )
            for e in data.validated_data["events"]
        ]
        StudyEvent.objects.bulk_create(events)
        return Response({"stored": len(events)}, status=status.HTTP_201_CREATED)


class StudySummaryView(APIView):
    """Por estudiante y guía: minutos activos, secciones vistas, primera y última visita."""

    def get(self, request, slug):
        if not request.user.is_teacher:
            raise PermissionDenied("Solo para docentes.")
        course = get_course_for(request.user, slug)
        groups = course.groups.all()
        group_id = request.query_params.get("group")
        if group_id:
            groups = groups.filter(id=group_id)
        enrollments = (
            Enrollment.objects.filter(group__in=groups, status=Enrollment.Status.ACTIVE)
            .select_related("user")
            .order_by("user__last_name", "user__first_name")
        )
        users = {e.user_id: e.user for e in enrollments}
        guides = list(course.resources.filter(kind=Resource.Kind.GUIDE))

        stats = (
            StudyEvent.objects.filter(resource__in=guides, user_id__in=users)
            .values("user_id", "resource_id")
            .annotate(
                seconds=Sum("seconds"),
                sections=Count("section", filter=Q(kind=StudyEvent.Kind.SECTION), distinct=True),
                first_seen=Min("created_at"),
                last_seen=Max("created_at"),
            )
        )
        by_key = {(s["user_id"], s["resource_id"]): s for s in stats}

        rows = []
        for uid, user in users.items():
            cells = []
            for guide in guides:
                s = by_key.get((uid, guide.id))
                total = len(guide.sections) or 1
                cells.append(
                    {
                        "resource": guide.slug,
                        "opened": s is not None,
                        "minutes": round((s["seconds"] or 0) / 60, 1) if s else 0,
                        "progress": round(min(s["sections"], total) / total, 2) if s else 0,
                        "first_seen": s["first_seen"] if s else None,
                        "last_seen": s["last_seen"] if s else None,
                    }
                )
            rows.append(
                {"student": {"id": uid, "name": str(user), "code": user.student_code}, "guides": cells}
            )
        return Response(
            {
                "guides": [{"slug": g.slug, "title": g.title, "sections": len(g.sections)} for g in guides],
                "students": rows,
            }
        )
