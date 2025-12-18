from rest_framework.routers import DefaultRouter
from .views import PlayerStatsViewSet, TeamStatsViewSet

router = DefaultRouter()
router.register(r"team-stats", TeamStatsViewSet, basename="team-stats")
router.register(r"player-stats", PlayerStatsViewSet, basename="player-stats")

urlpatterns = router.urls
