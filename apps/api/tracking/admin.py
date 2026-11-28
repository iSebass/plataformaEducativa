from django.contrib import admin

from .models import StudyEvent


@admin.register(StudyEvent)
class StudyEventAdmin(admin.ModelAdmin):
    list_display = ["created_at", "user", "resource", "kind", "section", "seconds"]
    list_filter = ["kind", "resource__course"]
    search_fields = ["user__email", "user__last_name", "resource__title"]
    date_hierarchy = "created_at"
