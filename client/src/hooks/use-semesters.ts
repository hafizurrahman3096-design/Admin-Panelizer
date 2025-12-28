import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertSemester } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useSemesters(branchId?: number) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const queryKey = branchId ? [api.semesters.list.path, { branchId }] : [api.semesters.list.path];

  const semestersQuery = useQuery({
    queryKey,
    enabled: !!branchId,
    queryFn: async () => {
      if (!branchId) return [];
      const url = `${api.semesters.list.path}?branchId=${branchId}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch semesters");
      return api.semesters.list.responses[200].parse(await res.json());
    },
  });

  const createSemesterMutation = useMutation({
    mutationFn: async (data: InsertSemester) => {
      const res = await fetch(api.semesters.create.path, {
        method: api.semesters.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create semester");
      }
      return api.semesters.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.semesters.list.path, { branchId: variables.branchId }] 
      });
      toast({ title: "Success", description: "Semester added successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteSemesterMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.semesters.delete.path, { id });
      const res = await fetch(url, {
        method: api.semesters.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete semester");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.semesters.list.path] });
      toast({ title: "Success", description: "Semester deleted successfully" });
    },
  });

  return {
    semesters: semestersQuery.data,
    isLoading: semestersQuery.isLoading,
    createSemester: createSemesterMutation.mutate,
    isCreating: createSemesterMutation.isPending,
    deleteSemester: deleteSemesterMutation.mutate,
    isDeleting: deleteSemesterMutation.isPending,
  };
}
