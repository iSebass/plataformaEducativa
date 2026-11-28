from django.urls import path

from tracking.views import StudySummaryView

from .views import CourseDetailView, CourseListView, ResourceDetailView

urlpatterns = [
    path("courses/", CourseListView.as_view()),
    path("courses/<slug:slug>/", CourseDetailView.as_view()),
    path("courses/<slug:slug>/resources/<slug:resource>/", ResourceDetailView.as_view()),
    path("courses/<slug:slug>/study-summary/", StudySummaryView.as_view()),
]
