# analytics/signals.py
import logging
from django.db import transaction
from django.db.models import Sum, F
from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

from matches.models import Match, Goal, Card
from players.models import Player
from teams.models import Team
from analytics.models import PlayerStats, TeamStats

logger = logging.getLogger(__name__)


# -----------------------
# Пересчёт статистики
# -----------------------
def recalc_team_stats(team_id: int):
    """Безопасно пересчитать статистику команды по team_id (если команда есть)."""
    try:
        team = Team.objects.get(id=team_id)
    except Team.DoesNotExist:
        logger.debug(f"[analytics] recalc_team_stats: Team {team_id} not found, skip")
        return

    stats, _ = TeamStats.objects.get_or_create(team=team)

    matches_home = Match.objects.filter(home_team=team)
    matches_away = Match.objects.filter(away_team=team)
    # безопаснее объединять через |, а не union()
    all_matches = matches_home | matches_away

    stats.matches_played = all_matches.count()

    stats.goals_scored = (
        (matches_home.aggregate(s=Sum("home_score"))["s"] or 0)
        + (matches_away.aggregate(s=Sum("away_score"))["s"] or 0)
    )
    stats.goals_conceded = (
        (matches_home.aggregate(s=Sum("away_score"))["s"] or 0)
        + (matches_away.aggregate(s=Sum("home_score"))["s"] or 0)
    )

    wins = (
        matches_home.filter(home_score__gt=F("away_score")).count()
        + matches_away.filter(away_score__gt=F("home_score")).count()
    )
    draws = (
        matches_home.filter(home_score=F("away_score")).count()
        + matches_away.filter(home_score=F("away_score")).count()
    )
    losses = stats.matches_played - wins - draws

    stats.wins = wins
    stats.draws = draws
    stats.losses = max(losses, 0)

    # NOTE: points — вычисляемое свойство (@property) в модели TeamStats,
    # поэтому здесь его НЕ присваиваем.
    stats.save()
    logger.debug(f"[analytics] recalc_team_stats: done for team_id={team_id}")


def recalc_player_stats(player_id: int):
    """Безопасно пересчитать статистику игрока по player_id (если игрок есть)."""
    if not Player.objects.filter(id=player_id).exists():
        logger.debug(f"[analytics] recalc_player_stats: Player {player_id} not found, skip")
        return

    player = Player.objects.get(id=player_id)
    stats, _ = PlayerStats.objects.get_or_create(player=player)

    stats.goals = Goal.objects.filter(player=player).count()
    stats.yellow_cards = Card.objects.filter(player=player, card_type="yellow").count()
    stats.red_cards = Card.objects.filter(player=player, card_type="red").count()

    # считаем количество матчей, где игрок фигурировал в событиях (гол/карточка)
    goal_match_ids = set(Goal.objects.filter(player=player).values_list("match_id", flat=True))
    card_match_ids = set(Card.objects.filter(player=player).values_list("match_id", flat=True))
    stats.matches_played = len(goal_match_ids | card_match_ids)

    stats.save()
    logger.debug(f"[analytics] recalc_player_stats: done for player_id={player_id}")


# -----------------------
# Сигналы: ставим on_commit callbacks
# -----------------------

@receiver([post_save, post_delete], sender=Goal)
def goal_changed(sender, instance, **kwargs):
    """При создании/удалении гола — после commit пересчитать:
       - статистику игрока (если игрок существует)
       - статистику команд матча (если матч существует)
    """
    match_id = getattr(instance, "match_id", None)
    player_id = getattr(instance, "player_id", None)

    def _cb():
        try:
            if match_id and Match.objects.filter(id=match_id).exists():
                m = Match.objects.get(id=match_id)
                if m.home_team_id:
                    recalc_team_stats(m.home_team_id)
                if m.away_team_id:
                    recalc_team_stats(m.away_team_id)

            if player_id and Player.objects.filter(id=player_id).exists():
                recalc_player_stats(player_id)
        except Exception as e:
            logger.exception(f"[analytics] goal_changed on_commit error: {e}")

    transaction.on_commit(_cb)


@receiver([post_save, post_delete], sender=Card)
def card_changed(sender, instance, **kwargs):
    """При создании/удалении карточки — аналогично голу."""
    match_id = getattr(instance, "match_id", None)
    player_id = getattr(instance, "player_id", None)

    def _cb():
        try:
            if match_id and Match.objects.filter(id=match_id).exists():
                m = Match.objects.get(id=match_id)
                if m.home_team_id:
                    recalc_team_stats(m.home_team_id)
                if m.away_team_id:
                    recalc_team_stats(m.away_team_id)

            if player_id and Player.objects.filter(id=player_id).exists():
                recalc_player_stats(player_id)
        except Exception as e:
            logger.exception(f"[analytics] card_changed on_commit error: {e}")

    transaction.on_commit(_cb)


@receiver([post_save, post_delete], sender=Match)
def match_changed(sender, instance, **kwargs):
    """При изменении/удалении матча — после commit пересчитать обе команды (если они существуют)."""
    home_id = getattr(instance, "home_team_id", None)
    away_id = getattr(instance, "away_team_id", None)

    def _cb():
        try:
            if home_id and Team.objects.filter(id=home_id).exists():
                recalc_team_stats(home_id)
            if away_id and Team.objects.filter(id=away_id).exists():
                recalc_team_stats(away_id)
        except Exception as e:
            logger.exception(f"[analytics] match_changed on_commit error: {e}")

    transaction.on_commit(_cb)
