import { Layout } from "@/components/Layout";
import { useBranches } from "@/hooks/use-branches";
import { useUniversities } from "@/hooks/use-universities";
import { BranchCard } from "@/components/BranchCard";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PyqUploadDialog } from "@/components/PyqUploadDialog";

export default function Home() {
  const { branches, isLoading: branchesLoading } = useBranches();
  const { universities, isLoading: universitiesLoading } = useUniversities();
  const [search, setSearch] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<string>("all");

  const filteredBranches = branches?.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(search.toLowerCase());
    const matchesUniversity = selectedUniversity === "all" || b.universityId === parseInt(selectedUniversity);
    return matchesSearch && matchesUniversity;
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-primary/5">
        <div className="container mx-auto px-4 text-center z-10 relative">
          <div className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-primary uppercase bg-primary/10 rounded-full">
            Previous Year Question Portal
          </div>
          <h1 className="text-4xl md:text-6xl font-bold font-display text-foreground mb-6 max-w-4xl mx-auto leading-tight">
            Master Your Exams with <br />
            <span className="text-primary">Past Papers</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Access a comprehensive collection of previous year question papers for MBBS, BDS, and other medical streams. Organized, searchable, and always free.
          </p>
          
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select value={selectedUniversity || "all"} onValueChange={setSelectedUniversity}>
                <SelectTrigger className="h-12 text-base rounded-xl shadow-sm border-primary/10 focus:border-primary bg-background">
                  <SelectValue placeholder="Select University" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Universities</SelectItem>
                  {universities?.map((uni) => (
                    <SelectItem key={uni.id} value={uni.id.toString()}>
                      {uni.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  className="pl-9 h-12 text-base rounded-xl shadow-sm border-primary/10 focus:border-primary focus:ring-4 focus:ring-primary/10 bg-background"
                  placeholder="Search for your branch..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-primary/10">
              <p className="text-sm text-muted-foreground">Have a paper to contribute?</p>
              <PyqUploadDialog />
            </div>
          </div>
        </div>
        
        {/* Abstract Shapes for background */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </section>

      {/* Branches Grid */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-bold font-display">Select Your Branch</h2>
            <div className="h-px bg-border flex-1 ml-6" />
          </div>

          {branchesLoading || universitiesLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBranches?.length === 0 ? (
                <div className="col-span-full text-center py-20 text-muted-foreground">
                  No branches found matching "{search}"
                </div>
              ) : (
                filteredBranches?.map((branch, idx) => (
                  <BranchCard key={branch.id} branch={branch} index={idx} />
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
