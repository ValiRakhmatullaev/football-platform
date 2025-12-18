import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { motion } from "framer-motion"; // Для анимаций

interface TeamStats {
  id: number;
  team_name: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_scored: number;
  goals_conceded: number;
  points: number;
}

export default function Table() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["team-stats"],
    queryFn: async () => {
      const res = await axios.get("http://127.0.0.1:8000/api/analytics/team-stats/");
      const result = Array.isArray(res.data.results) ? res.data.results : res.data;
      console.log("API Response:", result); // Отладка структуры данных
      return result;
    },
  });

  // Сортировка данных по очкам (убывание)
  const sortedData = React.useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => (b.points || 0) - (a.points || 0));
  }, [data]);

  if (isLoading)
    return (
      <p className="text-center text-gray-800 mt-10 font-semibold">
        Загрузка турнирной таблицы...
      </p>
    );

  if (error)
    return (
      <p className="text-center text-red-600 mt-10 font-semibold">
        Произошла ошибка при загрузке данных. Пожалуйста, попробуйте позже. 😢
      </p>
    );

  if (!sortedData || sortedData.length === 0)
    return (
      <p className="text-center text-gray-600 mt-10 font-semibold">
        На данный момент данные отсутствуют.
      </p>
    );

  return (
    <div className="max-w-6xl mx-auto mt-16 bg-gradient-to-br from-white to-[#E6F0FA] rounded-2xl shadow-2xl border-2 border-[#0077CC] overflow-hidden">
      <h1 className="text-4xl font-extrabold text-center py-6 bg-gradient-to-r from-[#0077CC] to-[#FFC107] text-white drop-shadow-lg">
        🏆 Официальная турнирная таблица
      </h1>

      <table className="w-full text-center border-collapse">
        <thead className="bg-[#0077CC] text-white uppercase text-xs md:text-sm">
          <tr>
            <th className="py-3 px-4 text-left pl-6 font-medium">#</th>
            <th className="py-3 px-4 text-left pl-6 font-medium">Команда</th>
            <th className="py-3 px-4 font-medium">Матчи</th>
            <th className="py-3 px-4 font-medium">Победы</th>
            <th className="py-3 px-4 font-medium">Ничьи</th>
            <th className="py-3 px-4 font-medium">Поражения</th>
            <th className="py-3 px-4 font-medium">Забито</th>
            <th className="py-3 px-4 font-medium">Пропущено</th>
            <th className="py-3 px-4 font-medium">Разница</th>
            <th className="py-3 px-4 font-medium">Очки</th>
          </tr>
        </thead>

        <tbody>
          {sortedData.map((team: TeamStats, index: number) => {
            const goalDifference = team.goals_scored - team.goals_conceded;

            return (
              <motion.tr
                key={team.id || index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
                className="bg-gradient-to-br from-white to-[#F5F5F5] transition-all duration-300 cursor-pointer"
                whileHover={{
                  background: "linear-gradient(to right, #E6F0FA, #DDE6FF)",
                  scale: 1.02, // Увеличил масштаб для заметности
                }}
              >
                <td className="py-3 px-4 text-left pl-6 font-semibold text-gray-800 border-b border-gray-200">
                  {index + 1}
                </td>
                <td className="py-3 px-4 text-left font-semibold text-gray-800 border-b border-gray-200">
                  {team.team_name || "Неизвестная команда"}
                </td>
                <td className="py-3 px-4 text-gray-700 border-b border-gray-200">
                  {team.matches_played || 0}
                </td>
                <td className="py-3 px-4 text-[#0077CC] font-bold border-b border-gray-200">
                  {team.wins || 0}
                </td>
                <td className="py-3 px-4 text-[#FFC107] border-b border-gray-200">
                  {team.draws || 0}
                </td>
                <td className="py-3 px-4 text-[#FF4D6D] border-b border-gray-200">
                  {team.losses || 0}
                </td>
                <td className="py-3 px-4 text-gray-700 border-b border-gray-200">
                  {team.goals_scored || 0}
                </td>
                <td className="py-3 px-4 text-gray-700 border-b border-gray-200">
                  {team.goals_conceded || 0}
                </td>
                <td
                  className={`py-3 px-4 font-bold border-b border-gray-200 ${
                    goalDifference > 0
                      ? "text-[#0077CC]"
                      : goalDifference < 0
                      ? "text-[#FF4D6D]"
                      : "text-gray-600"
                  }`}
                >
                  {goalDifference >= 0 ? `+${goalDifference}` : goalDifference}
                </td>
                <td className="py-3 px-4 font-bold text-[#FFC107] border-b border-gray-200">
                  {team.points || 0}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>

      <div className="py-6 text-center text-gray-600 text-base border-t-2 border-[#0077CC]">
        Актуальная статистика команд по состоянию на{" "}
        {new Date().toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </div>
    </div>
  );
}