from rest_framework import serializers
from .models import PlayerStats, TeamStats

class PlayerStatsSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.name", read_only=True)
    team_name = serializers.CharField(source="player.team.name", read_only=True)

    class Meta:
        model = PlayerStats
        fields = [
            "id",
            "player_name",
            "team_name",
            "matches_played",
            "goals",
            "assists",
            "yellow_cards",
            "red_cards",
        ]


class TeamStatsSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source="team.name", read_only=True)
    points = serializers.IntegerField(read_only=True)

    class Meta:
        model = TeamStats
        fields = [
            "id",
            "team_name",
            "matches_played",
            "wins",
            "draws",
            "losses",
            "goals_scored",
            "goals_conceded",
            "points",
        ]
