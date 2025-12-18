from django.db import models
from teams.models import Team

class Player(models.Model):
    name = models.CharField(max_length=100, verbose_name="Имя игрока")
    team = models.ForeignKey(
        Team,
        on_delete=models.CASCADE,
        related_name="players",
        verbose_name="Команда"
    )
    position = models.CharField(max_length=50, blank=True, null=True, verbose_name="Позиция")
    photo_url = models.URLField(blank=True, null=True, verbose_name="Фото (URL)")

    class Meta:
        verbose_name = "Игрок"
        verbose_name_plural = "Игроки"

    def __str__(self):
        return f"{self.name} ({self.team.name})"
