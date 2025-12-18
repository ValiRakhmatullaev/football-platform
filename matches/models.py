from django.db import models
from leagues.models import League
from teams.models import Team
from players.models import Player


class Match(models.Model):
    league = models.ForeignKey(
        League,
        on_delete=models.CASCADE,
        related_name="matches",
        verbose_name="Лига"
    )

    home_team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="home_matches",
        verbose_name="Хозяева"
    )
    away_team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="away_matches",
        verbose_name="Гости"
    )
    date = models.DateTimeField(verbose_name="Дата матча")

    home_score = models.PositiveIntegerField(default=0, verbose_name="Голы хозяев")
    away_score = models.PositiveIntegerField(default=0, verbose_name="Голы гостей")

    youtube_video_id = models.CharField(
        max_length=11,
        blank=True,
        null=True,
        verbose_name="YouTube Video ID",
        help_text="11-символьный ID из URL"
    )

    class Meta:
        verbose_name = "Матч"
        verbose_name_plural = "Матчи"

    def __str__(self):
        return f"{self.home_team} vs {self.away_team} ({self.date.date()})"


# ------------------------
# ⚽ ГОЛЫ
# ------------------------
class Goal(models.Model):
    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name="goals")
    player = models.ForeignKey(
        Player,
        on_delete=models.CASCADE,
        related_name="goals",
        verbose_name="Автор гола"
    )
    assist = models.ForeignKey(
        Player,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assists",
        verbose_name="Ассистент"
    )
    minute = models.PositiveIntegerField(verbose_name="Минута")

    class Meta:
        verbose_name = "Гол"
        verbose_name_plural = "Голы"

    def __str__(self):
        if self.assist:
            return f"{self.player} (ассист: {self.assist}) – {self.minute}'"
        return f"{self.player} – {self.minute}'"


# ------------------------
# 🟥 КАРТОЧКИ
# ------------------------
class Card(models.Model):
    YELLOW = "yellow"
    RED = "red"
    CARD_TYPES = [
        (YELLOW, "Жёлтая"),
        (RED, "Красная"),
    ]

    match = models.ForeignKey(Match, on_delete=models.CASCADE, related_name="cards")
    player = models.ForeignKey(Player, on_delete=models.CASCADE, related_name="cards")
    card_type = models.CharField(max_length=10, choices=CARD_TYPES)
    minute = models.PositiveIntegerField(verbose_name="Минута")

    class Meta:
        verbose_name = "Карточка"
        verbose_name_plural = "Карточки"

    def __str__(self):
        return f"{self.player} – {self.get_card_type_display()} ({self.minute}')"
