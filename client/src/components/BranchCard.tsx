import { Branch } from "@shared/schema";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Stethoscope, Microscope, Brain, Dna, FileText } from "lucide-react";

const ICONS = [Activity, Stethoscope, Microscope, Brain, Dna, FileText];

interface BranchCardProps {
  branch: Branch;
  index: number;
}

export function BranchCard({ branch, index }: BranchCardProps) {
  // Deterministically pick an icon based on ID or index
  const Icon = ICONS[index % ICONS.length];
  
  return (
    <Link href={`/branch/${branch.id}`}>
      <div className="group cursor-pointer">
        <Card className="h-full border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-card">
          <CardContent className="p-6 flex flex-col items-center text-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <Icon className="h-8 w-8 text-primary/80 group-hover:text-primary transition-colors" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-display text-foreground group-hover:text-primary transition-colors">
                {branch.name}
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Access question papers and resources
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Link>
  );
}
