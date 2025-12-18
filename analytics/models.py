from django.db import models
from django.db.models.signals import post_delete
from django.dispatch import receiver
from players.models import Player
from teams.models import Team


class PlayerStats(models.Model):
    player = models.OneToOneField(
        Player,
        on_delete=models.CASCADE,  # <— при удалении игрока статистика тоже удалится
        related_name="stats"
    )
    matches_played = models.PositiveIntegerField(default=0)
    goals = models.PositiveIntegerField(default=0)
    assists = models.PositiveIntegerField(default=0)
    yellow_cards = models.PositiveIntegerField(default=0)
    red_cards = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"Статистика {self.player.name}"


class TeamStats(models.Model):
    team = models.OneToOneField(
        Team,
        on_delete=models.CASCADE,  # <— при удалении команды статистика удалится
        related_name="stats"
    )
    matches_played = models.PositiveIntegerField(default=0)
    wins = models.PositiveIntegerField(default=0)
    draws = models.PositiveIntegerField(default=0)
    losses = models.PositiveIntegerField(default=0)
    goals_scored = models.PositiveIntegerField(default=0)
    goals_conceded = models.PositiveIntegerField(default=0)

    @property
    def points(self):
        return self.wins * 3 + self.draws

    @property
    def goal_difference(self):
        return self.goals_scored - self.goals_conceded

    def __str__(self):
        return f"{self.team.name}: {self.points} очков"
