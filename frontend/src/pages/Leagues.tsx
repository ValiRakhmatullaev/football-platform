import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { motion } from "framer-motion"; // Для анимаций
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
import { Card, CardContent } from "@/components/ui/card";

export default function Leagues() {
  const qc = useQueryClient();

  // --- Queries ---
  const { data: leagues, isLoading: leaguesLoading } = useQuery({
    queryKey: ["leagues"],
    queryFn: async () => {
      const res = await api.get("leagues/");
      return res.data.results || res.data;
    },
  });

  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: async () => {
      const res = await api.get("teams/");
      return res.data.results || res.data;
    },
  });

  // --- Mutations ---
  const createLeague = useMutation({
    mutationFn: (payload: any) => api.post("leagues/", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leagues"] }),
  });

  const updateLeague = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      api.put(`leagues/${id}/`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leagues"] }),
  });

  const deleteLeague = useMutation({
    mutationFn: (id: number) => api.delete(`leagues/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["leagues"] }),
  });

  // --- State ---
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [selectedTeams, setSelectedTeams] = useState<string[]>([]);

  const openCreate = () => {
    setEditId(null);
    setName("");
    setSelectedTeams([]);
    setDialogOpen(true);
  };

  const openEdit = (league: any) => {
    setEditId(league.id);
    setName(league.name);
    setSelectedTeams(league.teams?.map((t: any) => t.id.toString()) || []);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name) return;

    const payload = {
      name,
      team_ids: selectedTeams.map(Number),
    };

    if (editId) {
      await updateLeague.mutateAsync({ id: editId, payload });
    } else {
      await createLeague.mutateAsync(payload);
    }

    setDialogOpen(false);
    setEditId(null);
    setName("");
    setSelectedTeams([]);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Удалить лигу?")) return;
    await deleteLeague.mutateAsync(id);
  };

  if (leaguesLoading || teamsLoading)
    return <div className="p-6 text-gray-800 text-center">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-white text-gray-800 p-6">
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold tracking-wide text-gray-900 drop-shadow-md">Лиги</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] shadow-md rounded-full px-6 py-2 transition-colors duration-300"
                onClick={openCreate}
              >
                Добавить лигу
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] rounded-xl shadow-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-[#0077CC]">
                  {editId ? "Редактировать лигу" : "Добавить лигу"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Название лиги"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner"
                />
                <div>
                  <div className="font-medium mb-2 text-[#0077CC]">Выберите команды:</div>
                  <div className="space-y-2 max-h-48 overflow-y-auto bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] p-3 rounded-lg">
                    {teams.map((t: any) => (
                      <label key={t.id} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          value={t.id}
                          checked={selectedTeams.includes(t.id.toString())}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedTeams((prev) =>
                              prev.includes(val)
                                ? prev.filter((id) => id !== val)
                                : [...prev, val]
                            );
                          }}
                          className="w-4 h-4 text-[#0077CC] focus:ring-[#0077CC]"
                        />
                        <span className="text-gray-800">{t.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleSave}
                  className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] rounded-full px-4 py-2 transition-colors duration-300"
                >
                  {editId ? "Сохранить изменения" : "Создать"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {leagues.length === 0 ? (
            <div className="p-6 bg-gradient-to-br from-white to-[#E6F0FA] border-2 border-[#0077CC] rounded-xl shadow-md text-center">
              Нет лиг
            </div>
          ) : (
            leagues.map((l: any, i: number) => (
              <motion.div
                key={l.id}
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
                    <div className="font-bold text-2xl text-gray-800">{l.name}</div>
                    <div className="text-lg text-gray-600 mt-2">
                      Команды:{" "}
                      {l.teams?.length
                        ? l.teams.map((t: any) => t.name).join(", ")
                        : "—"}
                    </div>
                    <div className="flex gap-3 mt-5">
                      <Button
                        className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => openEdit(l)}
                      >
                        Редактировать
                      </Button>
                      <Button
                        className="bg-[#FF4D6D] hover:bg-[#FF4D6D]/90 text-white border-2 border-[#FF4D6D] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => handleDelete(l.id)}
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