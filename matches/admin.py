from django.contrib import admin, messages
from django.db.models.deletion import ProtectedError
from django import forms
from django.utils.safestring import mark_safe
import logging

from .models import Match, Goal, Card
from players.models import Player
from teams.models import Team
from leagues.models import League

logger = logging.getLogger(__name__)


class GoalInline(admin.TabularInline):
    model = Goal
    extra = 1


class CardInline(admin.TabularInline):
    model = Card
    extra = 1


class MatchForm(forms.ModelForm):
    class Meta:
        model = Match
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        # Если редактируем матч
        if self.instance.pk and self.instance.league:
            league = self.instance.league
            self.fields['home_team'].queryset = Team.objects.filter(league=league)
            self.fields['away_team'].queryset = Team.objects.filter(league=league)
        else:
            league_id = self.data.get('league') or self.initial.get('league')
            if league_id:
                self.fields['home_team'].queryset = Team.objects.filter(league_id=league_id)
                self.fields['away_team'].queryset = Team.objects.filter(league_id=league_id)
            else:
                self.fields['home_team'].queryset = Team.objects.none()
                self.fields['away_team'].queryset = Team.objects.none()

    def clean(self):
        cleaned_data = super().clean()
        league = cleaned_data.get("league")
        home_team = cleaned_data.get("home_team")
        away_team = cleaned_data.get("away_team")

        if league and home_team and home_team.league != league:
            self.add_error("home_team", "Команда должна принадлежать выбранной лиге")
        if league and away_team and away_team.league != league:
            self.add_error("away_team", "Команда должна принадлежать выбранной лиге")
        return cleaned_data


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    form = MatchForm
    inlines = [GoalInline, CardInline]
    list_display = ("league", "home_team", "away_team", "date", "home_score", "away_score")
    list_filter = ("league",)
    search_fields = ("home_team__name", "away_team__name")

    fieldsets = (
        (None, {
            "fields": ("league", "home_team", "away_team", "date")
        }),
        ("Результат", {
            "fields": ("home_score", "away_score", "youtube_video_id")
        }),
    )

    class Media:
        js = ['admin/js/filter_teams_by_league.js']  # ✅ обязательно список, не строка

    def render_change_form(self, request, context, *args, **kwargs):
        """Добавляем встроенный JS прямо в форму админки."""
        html_script = """
        <script>
        document.addEventListener("DOMContentLoaded", function() {
            const leagueSelect = document.querySelector("#id_league");
            const homeSelect = document.querySelector("#id_home_team");
            const awaySelect = document.querySelector("#id_away_team");
            if (!leagueSelect) return;

            leagueSelect.addEventListener("change", async function() {
                const leagueId = this.value;
                homeSelect.innerHTML = '<option value="">---------</option>';
                awaySelect.innerHTML = '<option value="">---------</option>';
                if (!leagueId) return;

                try {
                    const response = await fetch(`/api/teams/?league_id=${leagueId}`);
                    const teams = await response.json();
                    teams.forEach(team => {
                        const option1 = new Option(team.name, team.id);
                        const option2 = new Option(team.name, team.id);
                        homeSelect.add(option1);
                        awaySelect.add(option2);
                    });
                } catch (err) {
                    console.error("Ошибка при загрузке команд:", err);
                }
            });
        });
        </script>
        """
        context["media"] += mark_safe(html_script)
        return super().render_change_form(request, context, *args, **kwargs)

    def delete_model(self, request, obj):
        try:
            obj.delete()
            self.message_user(request, "Матч успешно удалён ✅", level=messages.SUCCESS)
        except ProtectedError as e:
            logger.exception("ProtectedError при удалении матча %s", getattr(obj, "id", None))
            self.message_user(request, f"Нельзя удалить матч: есть связанные объекты ({e})", level=messages.ERROR)
        except Exception:
            logger.exception("Ошибка при удалении матча %s", getattr(obj, "id", None))
            self.message_user(request, "Ошибка при удалении матча — см. логи сервера.", level=messages.ERROR)
