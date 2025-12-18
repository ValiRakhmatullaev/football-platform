from django.db import models
from leagues.models import League

class Team(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name="Название команды")
    league = models.ForeignKey(
        League,
        on_delete=models.CASCADE,
        related_name="teams",
        verbose_name="Лига"
    )
    logo_url = models.URLField(blank=True, null=True, verbose_name="Логотип (URL)")

    class Meta:
        verbose_name = "Команда"
        verbose_name_plural = "Команды"

    def __str__(self):
        return self.name
