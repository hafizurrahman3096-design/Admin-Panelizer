import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

interface PyqFilters {
  branchId?: number;
  semesterId?: number;
  year?: number;
}

export function usePyqs(filters: PyqFilters = {}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const queryString = new URLSearchParams();
  if (filters.branchId) queryString.append("branchId", String(filters.branchId));
  if (filters.semesterId) queryString.append("semesterId", String(filters.semesterId));
  if (filters.year) queryString.append("year", String(filters.year));

  const pyqsQuery = useQuery({
    queryKey: [api.pyqs.list.path, filters],
    queryFn: async () => {
      const url = `${api.pyqs.list.path}?${queryString.toString()}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch PYQs");
      return api.pyqs.list.responses[200].parse(await res.json());
    },
  });

  const createPyqMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      // Note: We don't set Content-Type header manually for FormData,
      // browser sets it with boundary automatically.
      const res = await fetch(api.pyqs.create.path, {
        method: api.pyqs.create.method,
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to upload PYQ");
      }
      return api.pyqs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pyqs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
      toast({ title: "Success", description: "PYQ uploaded successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deletePyqMutation = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.pyqs.delete.path, { id });
      const res = await fetch(url, {
        method: api.pyqs.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete PYQ");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pyqs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
      toast({ title: "Success", description: "PYQ deleted successfully" });
    },
  });

  return {
    pyqs: pyqsQuery.data,
    isLoading: pyqsQuery.isLoading,
    createPyq: createPyqMutation.mutateAsync,
    isCreating: createPyqMutation.isPending,
    deletePyq: deletePyqMutation.mutate,
    isDeleting: deletePyqMutation.isPending,
  };
}
