import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { motion } from "framer-motion"; // Для анимаций

interface PlayerStats {
  id: number;
  player_name: string;
  team_name: string;
  matches_played: number;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
}

export default function PlayerStats() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["player-stats"],
    queryFn: async () => {
      const res = await axios.get("http://127.0.0.1:8000/api/analytics/player-stats/");
      const result = Array.isArray(res.data.results) ? res.data.results : res.data;
      console.log("API Response:", result); // Отладка структуры данных
      return result;
    },
  });

  // Сортировка данных по голам (убывание)
  const sortedData = React.useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => (b.goals || 0) - (a.goals || 0));
  }, [data]);

  if (isLoading)
    return (
      <p className="text-center text-gray-800 mt-10 font-semibold">
        Загрузка статистики игроков...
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
        🥇 Статистика игроков
      </h1>

      <table className="w-full text-center border-collapse">
        <thead className="bg-[#0077CC] text-white uppercase text-xs md:text-sm">
          <tr>
            <th className="py-3 px-4 text-left pl-6 font-medium">#</th>
            <th className="py-3 px-4 text-left pl-6 font-medium">Игрок</th>
            <th className="py-3 px-4 font-medium">Команда</th>
            <th className="py-3 px-4 font-medium">Матчи</th>
            <th className="py-3 px-4 font-medium">Голы</th>
            <th className="py-3 px-4 font-medium">Ассисты</th>
            <th className="py-3 px-4 font-medium">Желтые</th>
            <th className="py-3 px-4 font-medium">Красные</th>
          </tr>
        </thead>

        <tbody>
          {sortedData.map((player: PlayerStats, index: number) => (
            <motion.tr
              key={player.id || index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
              className="bg-gradient-to-br from-white to-[#F5F5F5] transition-all duration-300 cursor-pointer"
              whileHover={{
                background: "linear-gradient(to right, #E6F0FA, #DDE6FF)",
                scale: 1.02,
              }}
            >
              <td className="py-3 px-4 text-left pl-6 font-semibold text-gray-800 border-b border-gray-200">
                {index + 1}
              </td>
              <td className="py-3 px-4 text-left font-semibold text-gray-800 border-b border-gray-200">
                {player.player_name || "Неизвестный игрок"}
              </td>
              <td className="py-3 px-4 text-gray-700 border-b border-gray-200">
                {player.team_name || "—"}
              </td>
              <td className="py-3 px-4 text-gray-700 border-b border-gray-200">
                {player.matches_played || 0}
              </td>
              <td className="py-3 px-4 text-[#0077CC] font-bold border-b border-gray-200">
                {player.goals || 0}
              </td>
              <td className="py-3 px-4 text-[#FFC107] border-b border-gray-200">
                {player.assists || 0}
              </td>
              <td className="py-3 px-4 text-[#FF4D6D] border-b border-gray-200">
                {player.yellow_cards || 0}
              </td>
              <td className="py-3 px-4 text-[#FF4D6D] font-bold border-b border-gray-200">
                {player.red_cards || 0}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      <div className="py-6 text-center text-gray-600 text-base border-t-2 border-[#0077CC]">
        Актуальная статистика игроков по состоянию на{" "}
        {new Date().toLocaleDateString("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </div>
    </div>
  );
}