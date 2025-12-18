document.addEventListener("DOMContentLoaded", function () {
    const leagueSelect = document.querySelector("#id_league");
    const homeSelect = document.querySelector("#id_home_team");
    const awaySelect = document.querySelector("#id_away_team");

    if (!leagueSelect || !homeSelect || !awaySelect) return;

    // Функция загрузки команд по выбранной лиге
    async function loadTeamsByLeague(leagueId) {
        homeSelect.innerHTML = '<option value="">---------</option>';
        awaySelect.innerHTML = '<option value="">---------</option>';

        if (!leagueId) return;

        try {
            const response = await fetch(`/admin/teams/team/?league__id__exact=${leagueId}&_popup=1`);
            const text = await response.text();

            const parser = new DOMParser();
            const doc = parser.parseFromString(text, "text/html");
            const rows = doc.querySelectorAll(".field-name a");

            rows.forEach(link => {
                const name = link.textContent.trim();
                const href = link.getAttribute("href");
                const match = href.match(/\/(\d+)\//);
                if (match) {
                    const id = match[1];
                    homeSelect.appendChild(new Option(name, id));
                    awaySelect.appendChild(new Option(name, id));
                }
            });
        } catch (err) {
            console.error("Ошибка при загрузке команд:", err);
        }
    }

    leagueSelect.addEventListener("change", function () {
        loadTeamsByLeague(this.value);
    });
});
