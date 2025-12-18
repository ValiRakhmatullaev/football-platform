import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";

// запрос списка команд
export const fetchTeams = async () => {
  const { data } = await api.get("teams/");
  return data;
};

export function useTeams() {
  return useQuery({
    queryKey: ["teams"],
    queryFn: fetchTeams,
    staleTime: 1000 * 30, // кэш 30 секунд
  });
}

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => api.post("teams/", payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });
}

export function useDeleteTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`teams/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });
}
