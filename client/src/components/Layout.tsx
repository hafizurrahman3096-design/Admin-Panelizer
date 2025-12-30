import { Link, useLocation } from "wouter";
import { BookOpen, GraduationCap, ArrowLeft, Mail, Phone, Instagram, Linkedin, Github, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
  showBack?: boolean;
}

export function Layout({ children, showBack }: LayoutProps) {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isHome = location === "/";

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {showBack && (
              <button 
                onClick={() => history.back()}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="h-5 w-5 text-foreground" />
              </button>
            )}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight hidden sm:inline-block">
                MedPrep<span className="text-primary">Library</span>
              </span>
            </Link>
          </div>

          <nav className="flex items-center gap-4">
            <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${isHome ? "text-primary" : "text-muted-foreground"}`}>
              Home
            </Link>
            <Link href="/admin/login" className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
              Admin
            </Link>
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              className="rounded-full"
              aria-label="Toggle dark mode"
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t py-8 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand */}
            <div className="text-center md:text-left">
              <p className="font-bold text-foreground mb-2">MedPrep Library</p>
              <p className="text-sm text-muted-foreground">Access previous year question papers for medical exams. Study smarter, succeed faster.</p>
            </div>
            
            {/* Contact Info */}
            <div className="text-center">
              <p className="font-bold text-foreground mb-3">Contact</p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center justify-center gap-2">
                  <Phone className="h-4 w-4" />
                  <a href="tel:+919395236443" className="hover:text-primary transition-colors">9395236443</a>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Mail className="h-4 w-4" />
                  <a href="mailto:web930653@gmail.com" className="hover:text-primary transition-colors">web930653@gmail.com</a>
                </div>
              </div>
            </div>
            
            {/* Social Links */}
            <div className="text-center md:text-right">
              <p className="font-bold text-foreground mb-3">Follow</p>
              <div className="flex gap-4 justify-center md:justify-end">
                <a 
                  href="https://www.instagram.com/hafizur805?igsh=Mmd4dzFxdzR5djNz" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a 
                  href="https://www.linkedin.com/in/hafizur-rahman-767655292?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
                <a 
                  href="https://github.com/hafizurrahman3096-design/myworkspace/commits?author=hafizurrahman3096-design" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t pt-6 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} MedPrep Library. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
