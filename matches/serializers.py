from rest_framework import serializers
from .models import Match, Goal, Card
from teams.models import Team
from players.models import Player


class PlayerSerializer(serializers.ModelSerializer):
    team_name = serializers.CharField(source="team.name", read_only=True)

    class Meta:
        model = Player
        fields = ("id", "name", "team_name", "position")


class GoalSerializer(serializers.ModelSerializer):
    player = PlayerSerializer(read_only=True)
    player_id = serializers.PrimaryKeyRelatedField(
        queryset=Player.objects.all(), write_only=True
    )

    class Meta:
        model = Goal
        fields = ("id", "player", "player_id", "minute")


class CardSerializer(serializers.ModelSerializer):
    player = PlayerSerializer(read_only=True)
    player_id = serializers.PrimaryKeyRelatedField(
        queryset=Player.objects.all(), write_only=True
    )

    class Meta:
        model = Card
        fields = ("id", "player", "player_id", "card_type", "minute")


class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = ("id", "name")


class MatchSerializer(serializers.ModelSerializer):
    home_team = TeamSerializer(read_only=True)
    away_team = TeamSerializer(read_only=True)

    goals = GoalSerializer(many=True, read_only=True)
    cards = CardSerializer(many=True, read_only=True)

    # Для создания/редактирования
    home_team_id = serializers.PrimaryKeyRelatedField(
        queryset=Team.objects.all(), write_only=True
    )
    away_team_id = serializers.PrimaryKeyRelatedField(
        queryset=Team.objects.all(), write_only=True
    )

    # Добавляем возможность принимать массивы
    goals_data = GoalSerializer(many=True, write_only=True, required=False)
    cards_data = CardSerializer(many=True, write_only=True, required=False)

    class Meta:
        model = Match
        fields = (
            "id",
            "home_team", "away_team",
            "home_team_id", "away_team_id",
            "date", "home_score", "away_score",
            "youtube_video_id",
            "goals", "cards",
            "goals_data", "cards_data",
        )

    def create(self, validated_data):
        home_team = validated_data.pop("home_team_id")
        away_team = validated_data.pop("away_team_id")
        goals_data = validated_data.pop("goals_data", [])
        cards_data = validated_data.pop("cards_data", [])

        match = Match.objects.create(
            home_team=home_team,
            away_team=away_team,
            **validated_data
        )

        for goal in goals_data:
            Goal.objects.create(match=match, player=goal["player_id"], minute=goal["minute"])

        for card in cards_data:
            Card.objects.create(
                match=match,
                player=card["player_id"],
                card_type=card["card_type"],
                minute=card["minute"]
            )

        return match

    def update(self, instance, validated_data):
        if "home_team_id" in validated_data:
            instance.home_team = validated_data.pop("home_team_id")
        if "away_team_id" in validated_data:
            instance.away_team = validated_data.pop("away_team_id")

        goals_data = validated_data.pop("goals_data", [])
        cards_data = validated_data.pop("cards_data", [])

        instance = super().update(instance, validated_data)

        if goals_data:
            instance.goals.all().delete()
            for goal in goals_data:
                Goal.objects.create(match=instance, player=goal["player_id"], minute=goal["minute"])

        if cards_data:
            instance.cards.all().delete()
            for card in cards_data:
                Card.objects.create(
                    match=instance,
                    player=card["player_id"],
                    card_type=card["card_type"],
                    minute=card["minute"]
                )

        return instance
