from django.contrib import admin
from django.db.models import F
from .models import PlayerStats, TeamStats


@admin.register(TeamStats)
class TeamStatsAdmin(admin.ModelAdmin):
    list_display = (
        "team",
        "matches_played",
        "wins",
        "draws",
        "losses",
        "goals_scored",
        "goals_conceded",
        "goal_difference_display",
        "points_display",
    )
    search_fields = ("team__name",)
    list_filter = ("team__league",)
    list_select_related = ("team",)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # считаем очки и разницу мячей прямо в базе
        qs = qs.annotate(
            points_calc=F("wins") * 3 + F("draws"),
            goal_diff=F("goals_scored") - F("goals_conceded"),
        )
        # сортировка: очки ↓, разница мячей ↓, забитые ↓
        return qs.order_by("-points_calc", "-goal_diff", "-goals_scored")

    def points_display(self, obj):
        return getattr(obj, "points_calc", obj.points)
    points_display.admin_order_field = "points_calc"
    points_display.short_description = "Очки"

    def goal_difference_display(self, obj):
        return getattr(obj, "goal_diff", obj.goal_difference)
    goal_difference_display.admin_order_field = "goal_diff"
    goal_difference_display.short_description = "Разница мячей"


@admin.register(PlayerStats)
class PlayerStatsAdmin(admin.ModelAdmin):
    list_display = (
        "player",
        "team_display",
        "matches_played",
        "goals",
        "assists",
        "yellow_cards",
        "red_cards",
        "total_contrib_display",
    )
    search_fields = ("player__name", "player__team__name")
    list_filter = ("player__team",)
    list_select_related = ("player__team",)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # сортировка по голам ↓, ассистам ↓
        qs = qs.annotate(total_contrib=F("goals") + F("assists"))
        return qs.order_by("-goals", "-assists")

    def team_display(self, obj):
        return obj.player.team.name
    team_display.short_description = "Команда"
    team_display.admin_order_field = "player__team__name"

    def total_contrib_display(self, obj):
        return getattr(obj, "total_contrib", obj.goals + obj.assists)
    total_contrib_display.short_description = "Голы + Ассисты"
    total_contrib_display.admin_order_field = "total_contrib"
