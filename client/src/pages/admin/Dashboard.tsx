import { AdminLayout } from "@/components/AdminLayout";
import { useAdminStats } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Library, FileText, Upload } from "lucide-react";
import { PyqUploadDialog } from "@/components/PyqUploadDialog";

export default function Dashboard() {
  const { data: stats } = useAdminStats();

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your academic resources</p>
        </div>
        <PyqUploadDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Branches</CardTitle>
            <Library className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalBranches || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Active academic streams</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total PYQs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalPyqs || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Question papers uploaded</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-card border rounded-xl p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <Upload className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-bold">Quick Upload</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mt-2">
            Upload new question papers directly here. Make sure you have the PDF ready.
          </p>
        </div>
        <div className="pt-2">
           <PyqUploadDialog />
        </div>
      </div>
    </AdminLayout>
  );
}
