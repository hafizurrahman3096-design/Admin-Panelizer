import { AdminLayout } from "@/components/AdminLayout";
import { usePyqs } from "@/hooks/use-pyqs";
import { PyqUploadDialog } from "@/components/PyqUploadDialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Trash2, Loader2, FileText, Download } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ManagePyqs() {
  const { pyqs, isLoading, deletePyq, isDeleting } = usePyqs();
  const [search, setSearch] = useState("");

  const filteredPyqs = pyqs?.filter(p => 
    p.subjectName.toLowerCase().includes(search.toLowerCase()) ||
    p.branch?.name.toLowerCase().includes(search.toLowerCase()) ||
    (p as any).type?.toLowerCase().includes(search.toLowerCase()) ||
    p.year.toString().includes(search)
  );

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-display">Question Papers</h1>
          <p className="text-muted-foreground">Manage and upload PDF files</p>
        </div>
        <PyqUploadDialog />
      </div>

      <div className="mb-6 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search by subject, branch, type or year..." 
          className="pl-9 bg-card"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Branch / Sem</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Uploaded</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                </TableCell>
              </TableRow>
            ) : filteredPyqs?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  No question papers found.
                </TableCell>
              </TableRow>
            ) : (
              filteredPyqs?.map((pyq) => (
                <TableRow key={pyq.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      {pyq.subjectName}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">
                    {(pyq as any).type || 'regular'}
                  </TableCell>
                  <TableCell>
                    {pyq.branch?.name} - Sem {pyq.semester?.semesterNumber}
                  </TableCell>
                  <TableCell>{pyq.year}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {pyq.uploadDate ? format(new Date(pyq.uploadDate), 'MMM d, yyyy') : '-'}
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" asChild>
                      <a href={pyq.filePath} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4 text-primary" />
                      </a>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this paper?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. The file will be permanently removed.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={() => deletePyq(pyq.id)}
                            disabled={isDeleting}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  );
}
