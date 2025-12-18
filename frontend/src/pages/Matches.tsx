import React, { useState, useEffect } from "react";
import { api } from "../api";
import { motion } from "framer-motion";

export default function Matches() {
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [leagues, setLeagues] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    home_team: "",
    away_team: "",
    date: "",
    home_score: 0,
    away_score: 0,
    youtube_video_id: "",
    goals: [] as any[],
    cards: [] as any[],
  });

  const [editId, setEditId] = useState<number | null>(null);

  // Фильтры
  const [filterTeam, setFilterTeam] = useState("");
  const [filterLeague, setFilterLeague] = useState("");

  // Загрузка данных
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resTeams, resPlayers, resMatches, resLeagues] = await Promise.all([
        api.get("teams/"),
        api.get("players/"),
        api.get("matches/"),
        api.get("leagues/"),
      ]);

      setTeams(resTeams.data.results || resTeams.data || []);
      setPlayers(resPlayers.data.results || resPlayers.data || []);
      setMatches(resMatches.data.results || resMatches.data || []);
      setLeagues(resLeagues.data.results || resLeagues.data || []);
    } catch (err: any) {
      console.error(err);
      setError("Ошибка загрузки данных. Проверьте API или соединение.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Обработчики формы ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addGoal = () => setForm({ ...form, goals: [...form.goals, { player: "", minute: "" }] });
  const addCard = () =>
    setForm({
      ...form,
      cards: [...form.cards, { player: "", minute: "", card_type: "yellow" }],
    });

  const updateGoal = (i: number, field: string, value: string) => {
    const updated = [...form.goals];
    updated[i][field] = value;
    setForm({ ...form, goals: updated });
  };

  const updateCard = (i: number, field: string, value: string) => {
    const updated = [...form.cards];
    updated[i][field] = value;
    setForm({ ...form, cards: updated });
  };

  const resetForm = () => {
    setForm({
      home_team: "",
      away_team: "",
      date: "",
      home_score: 0,
      away_score: 0,
      youtube_video_id: "",
      goals: [],
      cards: [],
    });
    setEditId(null);
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        home_team_id: Number(form.home_team),
        away_team_id: Number(form.away_team),
        date: form.date,
        home_score: Number(form.home_score),
        away_score: Number(form.away_score),
        youtube_video_id: form.youtube_video_id || null,
        goals_data: form.goals.map((g) => ({
          player_id: Number(g.player),
          minute: Number(g.minute),
        })),
        cards_data: form.cards.map((c) => ({
          player_id: Number(c.player),
          minute: Number(c.minute),
          card_type: c.card_type,
        })),
      };

      if (editId) {
        await api.put(`matches/${editId}/`, payload);
        alert("✅ Матч обновлён!");
      } else {
        await api.post("matches/", payload);
        alert("✅ Матч создан!");
      }

      await fetchData();
      resetForm();
    } catch (err: any) {
      if (err.response?.data) {
        alert("Ошибка: " + JSON.stringify(err.response.data, null, 2));
      } else {
        console.error(err);
      }
    }
  };

  const handleEdit = (m: any) => {
    setEditId(m.id);
    setForm({
      home_team: m.home_team?.id?.toString() || "",
      away_team: m.away_team?.id?.toString() || "",
      date: m.date,
      home_score: m.home_score,
      away_score: m.away_score,
      youtube_video_id: m.youtube_video_id || "",
      goals:
        m.goals?.map((g: any) => ({
          player: g.player?.id?.toString() || "",
          minute: g.minute.toString(),
        })) || [],
      cards:
        m.cards?.map((c: any) => ({
          player: c.player?.id?.toString() || "",
          minute: c.minute.toString(),
          card_type: c.card_type,
        })) || [],
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Удалить матч?")) return;
    await api.delete(`matches/${id}/`);
    await fetchData();
  };

  // --- Фильтрация матчей ---
  const filteredMatches = matches.filter((m) => {
    const byTeam =
      filterTeam === "" ||
      m.home_team?.id === Number(filterTeam) ||
      m.away_team?.id === Number(filterTeam);

    const byLeague =
      filterLeague === "" ||
      m.home_team?.league?.id === Number(filterLeague) ||
      m.away_team?.league?.id === Number(filterLeague);

    return byTeam && byLeague;
  });

  // --- Рендер ---
  if (loading) return <div className="p-6 text-gray-800 text-center">Загрузка...</div>;
  if (error) return <div className="p-6 text-red-600 text-center">{error}</div>;

  return (
    <div className="min-h-screen bg-white text-gray-800 p-6">
      <div className="max-w-5xl mx-auto relative z-10">
        <h1 className="text-4xl font-bold text-gray-900 drop-shadow-md mb-8">
          {editId ? "Редактировать матч" : "Добавить матч"}
        </h1>

        {/* === ФОРМА === */}
        <div className="space-y-4 bg-gradient-to-br from-white to-[#F5F5F5] p-6 rounded-xl shadow-lg">
          <select
            name="home_team"
            value={form.home_team}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          >
            <option value="">-- Домашняя команда --</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            name="away_team"
            value={form.away_team}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          >
            <option value="">-- Гостевая команда --</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <input
            type="datetime-local"
            name="date"
            value={form.date}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          />

          <input
            type="number"
            name="home_score"
            value={form.home_score}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          />

          <input
            type="number"
            name="away_score"
            value={form.away_score}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          />

          <input
            type="text"
            name="youtube_video_id"
            placeholder="YouTube Video ID"
            value={form.youtube_video_id}
            onChange={handleChange}
            className="w-full p-2 border-2 border-[#0077CC] rounded-md"
          />

          {/* ГОЛЫ */}
          <h2 className="text-xl font-semibold text-[#0077CC] mt-6">Голы</h2>
          {form.goals.map((g, i) => (
            <div key={i} className="flex space-x-2 my-2">
              <select
                value={g.player}
                onChange={(e) => updateGoal(i, "player", e.target.value)}
                className="w-1/2 p-2 border-2 border-[#0077CC] rounded-md"
              >
                <option value="">-- Игрок --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Минута"
                value={g.minute}
                onChange={(e) => updateGoal(i, "minute", e.target.value)}
                className="w-1/2 p-2 border-2 border-[#0077CC] rounded-md"
              />
            </div>
          ))}
          <button
            onClick={addGoal}
            className="bg-[#0077CC] text-white px-4 py-2 rounded-full"
          >
            + Добавить гол
          </button>

          {/* КАРТОЧКИ */}
          <h2 className="text-xl font-semibold text-[#0077CC] mt-6">Карточки</h2>
          {form.cards.map((c, i) => (
            <div key={i} className="flex space-x-2 my-2">
              <select
                value={c.player}
                onChange={(e) => updateCard(i, "player", e.target.value)}
                className="w-1/3 p-2 border-2 border-[#0077CC] rounded-md"
              >
                <option value="">-- Игрок --</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Минута"
                value={c.minute}
                onChange={(e) => updateCard(i, "minute", e.target.value)}
                className="w-1/3 p-2 border-2 border-[#0077CC] rounded-md"
              />
              <select
                value={c.card_type}
                onChange={(e) => updateCard(i, "card_type", e.target.value)}
                className="w-1/3 p-2 border-2 border-[#0077CC] rounded-md"
              >
                <option value="yellow">Жёлтая</option>
                <option value="red">Красная</option>
              </select>
            </div>
          ))}
          <button
            onClick={addCard}
            className="bg-[#FF4D6D] text-white px-4 py-2 rounded-full"
          >
            + Добавить карточку
          </button>

          {/* SUBMIT */}
          <div className="mt-6 flex gap-4">
            <button
              className="px-6 py-2 bg-[#0077CC] text-white rounded-full"
              onClick={handleSubmit}
            >
              {editId ? "Сохранить изменения" : "Создать матч"}
            </button>
            {editId && (
              <button
                className="px-6 py-2 bg-gray-400 text-white rounded-full"
                onClick={resetForm}
              >
                Отмена
              </button>
            )}
          </div>
        </div>

        {/* === ФИЛЬТРЫ === */}
        <div className="flex gap-4 my-8">
          <select
            value={filterLeague}
            onChange={(e) => setFilterLeague(e.target.value)}
            className="w-1/3 p-2 border-2 border-[#0077CC] rounded-md"
          >
            <option value="">Все лиги</option>
            {leagues.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <select
            value={filterTeam}
            onChange={(e) => setFilterTeam(e.target.value)}
            className="w-1/3 p-2 border-2 border-[#0077CC] rounded-md"
          >
            <option value="">Все команды</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {/* === СПИСОК МАТЧЕЙ === */}
        <h2 className="text-4xl font-bold text-gray-900 drop-shadow-md mb-8">Матчи</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredMatches.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="p-6 bg-gradient-to-br from-white to-[#E6F0FA] border-2 border-[#0077CC] rounded-xl shadow-lg">
                <div className="font-bold text-xl">
                  {m.home_team?.name} {m.home_score} : {m.away_score} {m.away_team?.name}
                </div>
                <div className="text-sm text-gray-600">
                  {new Date(m.date).toLocaleString()}
                </div>
                {m.youtube_video_id && (
                  <a
                    href={`https://youtube.com/watch?v=${m.youtube_video_id}`}
                    target="_blank"
                    className="text-[#0077CC] underline"
                  >
                    Видеообзор
                  </a>
                )}
                <div className="mt-2 text-sm">
                  Голы:{" "}
                  {m.goals?.map((g: any) => `${g.player?.name} (${g.minute}')`).join(", ") || "—"}
                </div>
                <div className="mt-1 text-sm">
                  Карточки:{" "}
                  {m.cards
                    ?.map(
                      (c: any) =>
                        `${c.player?.name} ${
                          c.card_type === "yellow" ? "🟨" : "🟥"
                        } (${c.minute}')`
                    )
                    .join(", ") || "—"}
                </div>
                <div className="flex gap-4 mt-4">
                  <button
                    className="bg-[#0077CC] text-white px-4 py-2 rounded-full"
                    onClick={() => handleEdit(m)}
                  >
                    Редактировать
                  </button>
                  <button
                    className="bg-[#FF4D6D] text-white px-4 py-2 rounded-full"
                    onClick={() => handleDelete(m.id)}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
