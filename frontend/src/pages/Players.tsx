import React, { useState, useEffect } from "react";
import { usePlayers, useCreatePlayer, useDeletePlayer } from "../hooks/usePlayers";
import { api } from "../api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Players() {
  const { data, isLoading, error, refetch } = usePlayers();
  const createPlayer = useCreatePlayer();
  const deletePlayer = useDeletePlayer();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "",
    position: "",
    photo_url: "",
    team: "",
  });
  const [teams, setTeams] = useState<{ id: number; name: string; league_name?: string }[]>([]);

  const positions = [
    { value: "нападающий", label: "Нападающий" },
    { value: "защитник", label: "Защитник" },
    { value: "полузащитник", label: "Полузащитник" },
    { value: "вратарь", label: "Вратарь" },
  ];

  useEffect(() => {
    api.get("teams/").then((res) => setTeams(res.data.results || res.data));
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.team) return;

    try {
      if (editId) {
        await api.put(`players/${editId}/`, {
          name: form.name,
          position: form.position,
          photo_url: form.photo_url,
          team: Number(form.team),
        });
      } else {
        await createPlayer.mutateAsync({
          name: form.name,
          position: form.position,
          photo_url: form.photo_url,
          team: Number(form.team),
        });
      }

      setDialogOpen(false);
      setForm({ name: "", position: "", photo_url: "", team: "" });
      setEditId(null);
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Удалить игрока?")) return;
    try {
      await deletePlayer.mutateAsync(id);
      refetch();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEdit = (player: any) => {
    setForm({
      name: player.name || "",
      position: player.position || "",
      photo_url: player.photo_url || "",
      team: player.team?.toString() || "",
    });
    setEditId(player.id);
    setDialogOpen(true);
  };

  if (isLoading) return <div className="p-4 bg-white text-gray-600 rounded-lg shadow-md">Загрузка игроков...</div>;
  if (error) return <div className="p-4 bg-white text-red-600 rounded-lg shadow-md">Ошибка загрузки</div>;

  const players = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];

  return (
    <div className="min-h-screen bg-white text-gray-800 p-6">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold tracking-wide text-gray-900 drop-shadow-md">Игроки ⚽</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] shadow-md rounded-full px-6 py-2 transition-colors duration-300"
                onClick={() => {
                  setForm({ name: "", position: "", photo_url: "", team: "" });
                  setEditId(null);
                }}
              >
                Добавить игрока
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white text-gray-800 border-2 border-[#0077CC] rounded-xl shadow-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-[#0077CC]">
                  {editId ? "Редактировать игрока" : "Добавить игрока"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Имя"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner"
                />
                <Select
                  value={form.position}
                  onValueChange={(val) => setForm({ ...form, position: val })}
                >
                  <SelectTrigger className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner">
                    <SelectValue placeholder="Позиция" />
                  </SelectTrigger>
                  <SelectContent className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC]">
                    {positions.map((p) => (
                      <SelectItem key={p.value} value={p.value} className="text-gray-800">
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Фото URL"
                  value={form.photo_url}
                  onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                  className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner"
                />
                <Select
                  value={form.team}
                  onValueChange={(val) => setForm({ ...form, team: val })}
                >
                  <SelectTrigger className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner">
                    <SelectValue placeholder="Команда" />
                  </SelectTrigger>
                  <SelectContent className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC]">
                    {teams.map((t) => (
                      <SelectItem key={t.id} value={t.id.toString()} className="text-gray-800">
                        {t.name} ({t.league_name || "—"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleSave}
                  className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] rounded-full px-4 py-2 transition-colors duration-300"
                >
                  {editId ? "Сохранить" : "Создать"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {players.length === 0 ? (
            <div className="p-6 bg-gradient-to-br from-white to-[#E6F0FA] border-2 border-[#0077CC] rounded-xl shadow-md text-center">Нет игроков</div>
          ) : (
            players.map((p: any, i: number) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  ease: "easeOut",
                  delay: i * 0.1,
                }}
                whileHover={{
                  scale: 1.03,
                  transition: { duration: 0.3, ease: "easeOut" },
                }}
              >
                <Card className="bg-gradient-to-br from-white to-[#E6F0FA] border-2 border-[#0077CC] rounded-xl shadow-lg hover:shadow-xl hover:border-[#FFC107] transition-all duration-300">
                  <CardContent className="flex flex-col items-center p-6">
                    {p.photo_url ? (
                      <img
                        src={p.photo_url}
                        alt={p.name}
                        className="w-32 h-32 rounded-full object-cover border-4 border-[#0077CC] mb-4"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-white to-[#E6F0FA] flex items-center justify-center text-gray-800 text-4xl font-bold">
                        {p.name.charAt(0)}
                      </div>
                    )}
                    <div className="font-bold text-2xl text-gray-800">{p.name}</div>
                    <div className="text-lg text-gray-600 mt-2">
                      {p.position || "—"} <br />
                      <span className="text-[#FFC107]">{p.team_name || "Без команды"}</span>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <Button
                        size="sm"
                        className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => handleEdit(p)}
                      >
                        Редактировать
                      </Button>
                      <Button
                        size="sm"
                        className="bg-[#FF4D6D] hover:bg-[#FF4D6D]/90 text-white border-2 border-[#FF4D6D] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => handleDelete(p.id)}
                      >
                        Удалить
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}