import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ThemeProvider } from "@/components/ThemeProvider";

import Home from "@/pages/Home";
import BranchPage from "@/pages/BranchPage";
import SemesterPage from "@/pages/SemesterPage";
import NotFound from "@/pages/not-found";

// Admin Pages
import AdminLogin from "@/pages/admin/Login";
import Dashboard from "@/pages/admin/Dashboard";
import ManageBranches from "@/pages/admin/Branches";
import ManageSemesters from "@/pages/admin/Semesters";
import ManagePyqs from "@/pages/admin/Pyqs";

function Router() {
  return (
    <Switch>
      {/* Student Routes */}
      <Route path="/" component={Home} />
      <Route path="/branch/:id" component={BranchPage} />
      <Route path="/branch/:branchId/semester/:semesterId" component={SemesterPage} />

      {/* Admin Auth */}
      <Route path="/admin/login" component={AdminLogin} />

      {/* Protected Admin Routes */}
      <Route path="/admin/dashboard">
        {() => <ProtectedRoute component={Dashboard} />}
      </Route>
      <Route path="/admin/branches">
        {() => <ProtectedRoute component={ManageBranches} />}
      </Route>
      <Route path="/admin/semesters">
        {() => <ProtectedRoute component={ManageSemesters} />}
      </Route>
      <Route path="/admin/pyqs">
        {() => <ProtectedRoute component={ManagePyqs} />}
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
