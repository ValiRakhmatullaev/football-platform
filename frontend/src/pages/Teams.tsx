import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { useQueryClient, useMutation } from "@tanstack/react-query";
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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function Teams() {
  const qc = useQueryClient();

  const { data: teamsData, isLoading: teamsLoading } = useQuery({
    queryKey: ["teams"],
    queryFn: async () => {
      const res = await api.get("teams/");
      return res.data.results || res.data;
    },
  });

  const { data: leaguesData, isLoading: leaguesLoading } = useQuery({
    queryKey: ["leagues"],
    queryFn: async () => {
      const res = await api.get("leagues/");
      return res.data.results || res.data;
    },
  });

  const createTeam = useMutation({
    mutationFn: (payload: any) => api.post("teams/", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });

  const updateTeam = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      api.put(`teams/${id}/`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });

  const deleteTeam = useMutation({
    mutationFn: (id: number) => api.delete(`teams/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", league: "", logo_url: "" });

  const handleSave = async () => {
    if (!form.name || !form.league) return;

    if (editId) {
      await updateTeam.mutateAsync({
        id: editId,
        payload: {
          name: form.name,
          league: Number(form.league),
          logo_url: form.logo_url,
        },
      });
    } else {
      await createTeam.mutateAsync({
        name: form.name,
        league: Number(form.league),
        logo_url: form.logo_url,
      });
    }

    setDialogOpen(false);
    setEditId(null);
    setForm({ name: "", league: "", logo_url: "" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Удалить команду?")) return;
    await deleteTeam.mutateAsync(id);
  };

  const handleEdit = (team: any) => {
    setForm({
      name: team.name,
      league: team.league?.toString() || "",
      logo_url: team.logo_url || "",
    });
    setEditId(team.id);
    setDialogOpen(true);
  };

  if (teamsLoading || leaguesLoading) return <div className="p-6 text-gray-800 text-center">Загрузка...</div>;

  return (
    <div className="min-h-screen bg-white text-gray-800 p-6">
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold tracking-wide text-gray-900 drop-shadow-md">Команды</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] shadow-md rounded-full px-6 py-2 transition-colors duration-300"
                onClick={() => {
                  setEditId(null);
                  setForm({ name: "", league: "", logo_url: "" });
                }}
              >
                Добавить команду
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] rounded-xl shadow-lg">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-[#0077CC]">
                  {editId ? "Редактировать команду" : "Добавить команду"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <Input
                  placeholder="Название команды"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner"
                />
                <Select
                  value={form.league}
                  onValueChange={(val) => setForm({ ...form, league: val })}
                >
                  <SelectTrigger className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner">
                    <SelectValue placeholder="Выберите лигу" />
                  </SelectTrigger>
                  <SelectContent className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC]">
                    {leaguesData.map((l: any) => (
                      <SelectItem key={l.id} value={l.id.toString()} className="text-gray-800">
                        {l.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Логотип URL"
                  value={form.logo_url}
                  onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  className="bg-gradient-to-br from-white to-[#F5F5F5] border-2 border-[#0077CC] text-gray-800 rounded-md shadow-inner"
                />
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
          {teamsData.length === 0 ? (
            <div className="p-6 bg-gradient-to-br from-white to-[#E6F0FA] border-2 border-[#0077CC] rounded-xl shadow-md text-center">
              Нет команд
            </div>
          ) : (
            teamsData.map((t: any, i: number) => (
              <motion.div
                key={t.id}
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
                    {t.logo_url && (
                      <img
                        src={t.logo_url}
                        alt={t.name}
                        className="w-24 h-24 object-cover rounded-full border-4 border-[#0077CC] mb-4"
                      />
                    )}
                    <div className="font-bold text-2xl text-gray-800">{t.name}</div>
                    <div className="text-lg text-gray-600 mt-2">
                      Лига: {t.league_name || "—"}
                    </div>
                    <div className="flex gap-3 mt-5">
                      <Button
                        className="bg-[#0077CC] hover:bg-[#0077CC]/90 text-white border-2 border-[#0077CC] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => handleEdit(t)}
                      >
                        Редактировать
                      </Button>
                      <Button
                        className="bg-[#FF4D6D] hover:bg-[#FF4D6D]/90 text-white border-2 border-[#FF4D6D] rounded-full px-4 py-2 transition-colors duration-300"
                        onClick={() => handleDelete(t.id)}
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