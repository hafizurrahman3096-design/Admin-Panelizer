import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useBranches } from "@/hooks/use-branches";
import { useSemesters } from "@/hooks/use-semesters";
import { usePyqs } from "@/hooks/use-pyqs";
import { useUniversities } from "@/hooks/use-universities";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Upload, FileUp, Loader2 } from "lucide-react";

const uploadSchema = z.object({
  universityId: z.string().min(1, "University is required"),
  branchId: z.string().min(1, "Branch is required"),
  semesterId: z.string().min(1, "Semester is required"),
  year: z.string().min(4, "Valid year is required"),
  subjectName: z.string().min(1, "Subject name is required"),
  type: z.string().min(1, "Type is required"),
  file: z.any().refine((files) => files?.length === 1, "PDF file is required"),
  logo: z.any().optional(),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export function PyqUploadDialog() {
  const [open, setOpen] = useState(false);
  const { universities } = useUniversities();
  const { branches } = useBranches();
  const { createPyq, isCreating } = usePyqs();
  
  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      universityId: "",
      branchId: "",
      semesterId: "",
      year: "",
      subjectName: "",
      type: "regular",
    }
  });

  const selectedBranchId = form.watch("branchId");
  const selectedUniversityId = form.watch("universityId");
  const { semesters, isLoading: semestersLoading } = useSemesters(selectedBranchId ? parseInt(selectedBranchId) : undefined);
  
  const filteredBranches = branches?.filter(b => !selectedUniversityId || b.universityId === parseInt(selectedUniversityId));
  const filteredSemesters = semesters || [];

  async function onSubmit(values: UploadFormValues) {
    const formData = new FormData();
    formData.append("branchId", values.branchId);
    formData.append("semesterId", values.semesterId);
    formData.append("year", values.year);
    formData.append("subjectName", values.subjectName);
    formData.append("type", values.type);
    formData.append("file", values.file[0]);
    if (values.logo && values.logo.length > 0) {
      formData.append("logo", values.logo[0]);
    }

    try {
      await createPyq(formData);
      setOpen(false);
      form.reset({
        universityId: "",
        branchId: "",
        semesterId: "",
        year: "",
        subjectName: "",
        file: undefined,
        logo: undefined
      });
    } catch (error) {
      console.error(error);
    }
  }

  // Generate recent years
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg hover:shadow-primary/25">
          <Upload className="h-4 w-4" />
          Upload PYQ
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Question Paper</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 px-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="universityId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>University</FormLabel>
                    <Select onValueChange={(val) => {
                      field.onChange(val);
                      form.setValue("branchId", "");
                      form.setValue("semesterId", "");
                    }} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select University" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {universities?.map((u) => (
                          <SelectItem key={u.id} value={String(u.id)}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="branchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Branch</FormLabel>
                    <Select onValueChange={(val) => {
                      field.onChange(val);
                      form.setValue("semesterId", "");
                    }} value={field.value || ""} disabled={!selectedUniversityId}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Branch" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredBranches?.map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="semesterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Semester</FormLabel>
                    <Select 
                      onValueChange={field.onChange}
                      value={field.value || ""}
                      disabled={!selectedBranchId}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select Semester" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent position="popper" sideOffset={5} className="z-[100] min-w-[var(--radix-select-trigger-width)] max-h-[300px] overflow-y-auto">
                        {semestersLoading ? (
                          <div className="flex items-center justify-center py-2">
                            <Loader2 className="h-4 w-4 animate-spin" />
                          </div>
                        ) : (
                          [1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                            <SelectItem key={num} value={String(num)}>
                              {num}{num === 1 ? "st" : num === 2 ? "nd" : num === 3 ? "rd" : "th"} Semester
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Year" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent position="popper" sideOffset={5} className="z-[100] min-w-[var(--radix-select-trigger-width)] max-h-[300px] overflow-y-auto">
                        {years.map((y) => (
                          <SelectItem key={y} value={String(y)}>
                            {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="supplementary">Supplementary</SelectItem>
                        <SelectItem value="re-evaluation">Re-evaluation</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="subjectName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Anatomy" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="logo"
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <FormLabel>University Logo (Optional)</FormLabel>
                    <FormControl>
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full min-h-[80px] border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors p-4 text-center">
                          <FileUp className="w-6 h-6 mb-1 text-muted-foreground" />
                          <p className="text-xs text-muted-foreground">
                            {value && value.length > 0 ? value[0].name : "Upload Logo (PNG, JPG)"}
                          </p>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept=".png,.jpg,.jpeg"
                            onChange={(e) => onChange(e.target.files)}
                            {...field}
                          />
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="file"
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <FormLabel>PDF File</FormLabel>
                    <FormControl>
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full min-h-[100px] border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors p-4 text-center">
                          <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            {value && value.length > 0 ? value[0].name : "Upload PDF Question Paper"}
                          </p>
                          <input 
                            type="file" 
                            className="hidden" 
                            accept=".pdf"
                            onChange={(e) => onChange(e.target.files)}
                            {...field}
                          />
                        </label>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={isCreating} className="w-full">
                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isCreating ? "Uploading..." : "Upload Question Paper"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
