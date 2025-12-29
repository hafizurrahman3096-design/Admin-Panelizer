import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertUniversity } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useUniversities() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const universitiesQuery = useQuery({
    queryKey: [api.universities.list.path],
    queryFn: async () => {
      const res = await fetch(api.universities.list.path);
      if (!res.ok) throw new Error("Failed to fetch universities");
      return api.universities.list.responses[200].parse(await res.json());
    },
  });

  const createUniversityMutation = useMutation({
    mutationFn: async (data: InsertUniversity) => {
      const res = await fetch(api.universities.create.path, {
        method: api.universities.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create university");
      }
      return api.universities.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.universities.list.path] });
      toast({ title: "Success", description: "University created successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteUniversityMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.universities.delete.path, { id });
      const res = await fetch(url, {
        method: api.universities.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete university");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.universities.list.path] });
      toast({ title: "Success", description: "University deleted successfully" });
    },
  });

  return {
    universities: universitiesQuery.data,
    isLoading: universitiesQuery.isLoading,
    createUniversity: createUniversityMutation.mutate,
    isCreating: createUniversityMutation.isPending,
    deleteUniversity: deleteUniversityMutation.mutate,
    isDeleting: deleteUniversityMutation.isPending,
  };
}
