from django.contrib import admin

from .models import Course, Enrollment, Group, Institution, Resource


@admin.register(Institution)
class InstitutionAdmin(admin.ModelAdmin):
    list_display = ["name", "short_name", "email_domain"]


class GroupInline(admin.TabularInline):
    model = Group
    extra = 0
    fields = ["period", "number", "is_active"]


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["name", "institution", "code", "slug", "is_active"]
    list_filter = ["institution", "is_active"]
    prepopulated_fields = {"slug": ["name"]}
    inlines = [GroupInline]


class EnrollmentInline(admin.TabularInline):
    model = Enrollment
    extra = 0
    autocomplete_fields = ["user"]


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ["__str__", "period", "number", "is_active"]
    list_filter = ["period", "course__institution", "is_active"]
    filter_horizontal = ["teachers"]
    inlines = [EnrollmentInline]


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "kind", "unit", "order", "publish_at"]
    list_filter = ["course", "kind"]
    search_fields = ["title", "slug"]
