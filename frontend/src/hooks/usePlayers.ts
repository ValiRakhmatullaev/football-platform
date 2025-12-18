// frontend/src/hooks/usePlayers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

export const fetchPlayers = async () => {
  const { data } = await api.get("players/");
  return data;
};

export function usePlayers() {
  return useQuery({
    queryKey: ["players"],
    queryFn: fetchPlayers,
    staleTime: 1000 * 30,
  });
}

export function useCreatePlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => api.post("players/", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["players"] }),
  });
}

export function useDeletePlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`players/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["players"] }),
  });
}
