import { useRoute, Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useBranches } from "@/hooks/use-branches";
import { useSemesters } from "@/hooks/use-semesters";
import { Loader2, ChevronRight, Book } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function BranchPage() {
  const [, params] = useRoute("/branch/:id");
  const branchId = params ? parseInt(params.id) : undefined;
  
  const { branches } = useBranches();
  const { semesters, isLoading } = useSemesters(branchId);
  
  const branch = branches?.find(b => b.id === branchId);

  if (!branchId || (!branch && !isLoading)) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-destructive">Branch Not Found</h2>
          <Link href="/" className="text-primary hover:underline mt-4 inline-block">Go Home</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout showBack>
      <div className="bg-secondary/30 border-b py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold font-display text-foreground">{branch?.name}</h1>
          <p className="text-muted-foreground mt-2">Select your semester to view question papers</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {semesters?.sort((a, b) => a.semesterNumber - b.semesterNumber).map((semester) => (
              <Link key={semester.id} href={`/branch/${branchId}/semester/${semester.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary/0 hover:border-l-primary group">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/5 p-3 rounded-lg group-hover:bg-primary/10 transition-colors">
                        <Book className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">Semester {semester.semesterNumber}</h3>
                        <p className="text-sm text-muted-foreground">View Papers</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                  </CardContent>
                </Card>
              </Link>
            ))}
            {semesters?.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground bg-muted/20 rounded-xl border border-dashed">
                No semesters found for this branch yet.
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
