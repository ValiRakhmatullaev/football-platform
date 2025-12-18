from django.db import models

class League(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name="Название лиги")

    class Meta:
        verbose_name = "Лига"
        verbose_name_plural = "Лиги"

    def __str__(self):
        return self.name
