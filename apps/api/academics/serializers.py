from rest_framework import serializers

from .models import Course, Group, Resource


class GroupSerializer(serializers.ModelSerializer):
    students = serializers.IntegerField(read_only=True)

    class Meta:
        model = Group
        fields = ["id", "period", "number", "is_active", "students"]


class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = ["slug", "kind", "title", "unit", "order", "publish_at", "sections", "source_path"]


class CourseSerializer(serializers.ModelSerializer):
    institution = serializers.CharField(source="institution.name")

    class Meta:
        model = Course
        fields = ["slug", "code", "name", "description", "institution"]
