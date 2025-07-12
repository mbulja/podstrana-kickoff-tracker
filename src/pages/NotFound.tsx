
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    // Redirect to home after 5 seconds for search engine crawlers
    const timer = setTimeout(() => {
      window.location.href = "/";
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center max-w-md mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            Stranica nije pronađena
          </h2>
          <p className="text-muted-foreground mb-6">
            Stranica koju tražite ne postoji ili je premještena. 
            Bit ćete automatski preusmjereni na početnu stranicu za 5 sekundi.
          </p>
        </div>
        
        <div className="space-y-4">
          <Button asChild size="lg" className="w-full">
            <Link to="/">
              <Home className="mr-2 h-4 w-4" />
              Početna stranica
            </Link>
          </Button>
          
          <Button asChild variant="outline" size="lg" className="w-full">
            <button onClick={() => window.history.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Nazad
            </button>
          </Button>
        </div>

        <div className="mt-8 text-sm text-muted-foreground">
          <p>Malonogometni turnir Podstrana 2025</p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
