import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { useBranches } from "@/hooks/use-branches";
import { useSemesters } from "@/hooks/use-semesters";
import { usePyqs } from "@/hooks/use-pyqs";
import { Loader2, FileDown, Calendar, Search, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { format } from "date-fns";

export default function SemesterPage() {
  const [, params] = useRoute("/branch/:branchId/semester/:semesterId");
  const branchId = params ? parseInt(params.branchId) : undefined;
  const semesterId = params ? parseInt(params.semesterId) : undefined;
  
  const { branches } = useBranches();
  const { semesters } = useSemesters(branchId);
  const { pyqs, isLoading } = usePyqs({ branchId, semesterId });
  
  const [search, setSearch] = useState("");

  const branch = branches?.find(b => b.id === branchId);
  const semester = semesters?.find(s => s.id === semesterId);

  const filteredPyqs = pyqs?.filter(p => 
    p.subjectName.toLowerCase().includes(search.toLowerCase()) ||
    p.year.toString().includes(search)
  );

  return (
    <Layout showBack>
      <div className="bg-secondary/30 border-b py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <span>{branch?.name}</span>
                <span>/</span>
                <span>Semester {semester?.semesterNumber}</span>
              </div>
              <h1 className="text-3xl font-bold font-display text-foreground">Question Papers</h1>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search subject or year..." 
                className="pl-9 bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPyqs?.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
                No question papers found for this semester.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredPyqs?.map((pyq) => (
                  <div 
                    key={pyq.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-card border rounded-xl hover:shadow-md transition-shadow gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <div className="bg-primary/10 p-3 rounded-lg mt-1 sm:mt-0">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{pyq.subjectName}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1 bg-secondary px-2 py-0.5 rounded text-xs font-medium text-foreground">
                            Year: {pyq.year}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Uploaded: {pyq.uploadDate ? format(new Date(pyq.uploadDate), 'MMM d, yyyy') : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <a href={pyq.filePath} target="_blank" rel="noopener noreferrer">
                      <Button className="w-full sm:w-auto gap-2">
                        <FileDown className="h-4 w-4" />
                        Download PDF
                      </Button>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
