import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertBranch } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useBranches() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const branchesQuery = useQuery({
    queryKey: [api.branches.list.path],
    queryFn: async () => {
      const res = await fetch(api.branches.list.path);
      if (!res.ok) throw new Error("Failed to fetch branches");
      return api.branches.list.responses[200].parse(await res.json());
    },
  });

  const createBranchMutation = useMutation({
    mutationFn: async (data: InsertBranch) => {
      const res = await fetch(api.branches.create.path, {
        method: api.branches.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create branch");
      }
      return api.branches.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.branches.list.path] });
      toast({ title: "Success", description: "Branch created successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteBranchMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.branches.delete.path, { id });
      const res = await fetch(url, {
        method: api.branches.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete branch");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.branches.list.path] });
      toast({ title: "Success", description: "Branch deleted successfully" });
    },
  });

  return {
    branches: branchesQuery.data,
    isLoading: branchesQuery.isLoading,
    createBranch: createBranchMutation.mutate,
    isCreating: createBranchMutation.isPending,
    deleteBranch: deleteBranchMutation.mutate,
    isDeleting: deleteBranchMutation.isPending,
  };
}
