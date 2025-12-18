from rest_framework import viewsets
from .models import Team
from .serializers import TeamSerializer

class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()  # 👈 добавили обратно
    serializer_class = TeamSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        league_id = self.request.query_params.get("league_id")
        if league_id:
            queryset = queryset.filter(league_id=league_id)
        return queryset
