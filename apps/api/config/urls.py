from django.contrib import admin
from django.urls import include, path

admin.site.site_header = "iSebas Portal EDU"
admin.site.site_title = "Portal EDU"
admin.site.index_title = "Administración"

urlpatterns = [
    path("api/admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("academics.urls")),
    path("api/tracking/", include("tracking.urls")),
]
