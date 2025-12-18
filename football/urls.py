from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("leagues.urls")),
    path("api/", include("teams.urls")),
    path("api/", include("players.urls")),
    path("api/", include("matches.urls")),
    path("api/analytics/", include("analytics.urls")),
    path("static/<path:path>", serve, {"document_root": settings.STATIC_ROOT}),
]


if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
