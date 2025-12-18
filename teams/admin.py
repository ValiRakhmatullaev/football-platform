from django.contrib import admin
from .models import Team

@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "league", "logo_url")
    list_filter = ("league",)
    search_fields = ("name",)
