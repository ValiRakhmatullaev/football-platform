from rest_framework import serializers
from .models import League
from teams.models import Team
from teams.serializers import TeamSerializer

class LeagueSerializer(serializers.ModelSerializer):
    teams = TeamSerializer(many=True, read_only=True)  # вложенные команды
    team_ids = serializers.PrimaryKeyRelatedField(
        queryset=Team.objects.all(), many=True, write_only=True, source="teams"
    )

    class Meta:
        model = League
        fields = "__all__"
