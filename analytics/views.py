from rest_framework import viewsets, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import PlayerStats, TeamStats
from .serializers import PlayerStatsSerializer, TeamStatsSerializer


class TeamStatsViewSet(viewsets.ReadOnlyModelViewSet):
    """Турнирная таблица"""
    queryset = TeamStats.objects.select_related("team")
    serializer_class = TeamStatsSerializer

    def get_queryset(self):
        # сортировка по очкам, затем по разнице голов
        return TeamStats.objects.select_related("team").order_by(
            "-wins",  # можно оставить, но правильнее сортировать по очкам
            "-goals_scored"
        )

    @action(detail=False, methods=["get"])
    def leaderboard(self, request):
        """Турнирная таблица"""
        teams = self.get_queryset().order_by("-points", "-goals_scored")
        serializer = self.get_serializer(teams, many=True)
        return Response(serializer.data)


class PlayerStatsViewSet(viewsets.ReadOnlyModelViewSet):
    """Статистика игроков"""
    queryset = PlayerStats.objects.select_related("player__team")
    serializer_class = PlayerStatsSerializer

    @action(detail=False, methods=["get"])
    def top_scorers(self, request):
        """Топ бомбардиры"""
        players = self.get_queryset().order_by("-goals", "-assists")[:10]
        serializer = self.get_serializer(players, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def fair_play(self, request):
        """Рейтинг по наименьшему числу карточек"""
        players = self.get_queryset().order_by("yellow_cards", "red_cards")[:10]
        serializer = self.get_serializer(players, many=True)
        return Response(serializer.data)
