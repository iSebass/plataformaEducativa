from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Course, Enrollment, user_can_access_course, visible_resources
from .serializers import CourseSerializer, GroupSerializer, ResourceSerializer


def get_course_for(user, slug):
    course = get_object_or_404(Course.objects.select_related("institution"), slug=slug, is_active=True)
    if not user_can_access_course(user, course):
        raise PermissionDenied("No estás inscrito en este curso.")
    return course


class CourseListView(APIView):
    """Cursos visibles: todos para el docente, los inscritos para el estudiante."""

    def get(self, request):
        qs = Course.objects.filter(is_active=True).select_related("institution")
        if not request.user.is_teacher:
            qs = qs.filter(
                groups__enrollments__user=request.user,
                groups__enrollments__status=Enrollment.Status.ACTIVE,
                groups__is_active=True,
            ).distinct()
        return Response(CourseSerializer(qs, many=True).data)


class CourseDetailView(APIView):
    def get(self, request, slug):
        course = get_course_for(request.user, slug)
        data = CourseSerializer(course).data
        data["resources"] = ResourceSerializer(visible_resources(request.user, course), many=True).data
        if request.user.is_teacher:
            groups = course.groups.annotate(
                students=Count("enrollments", filter=Q(enrollments__status=Enrollment.Status.ACTIVE))
            )
            data["groups"] = GroupSerializer(groups, many=True).data
        return Response(data)


class ResourceDetailView(APIView):
    def get(self, request, slug, resource):
        course = get_course_for(request.user, slug)
        item = visible_resources(request.user, course).filter(slug=resource).first()
        if item is None:
            raise NotFound("Este recurso no existe o todavía no está publicado.")
        return Response(ResourceSerializer(item).data)
