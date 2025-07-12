
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    // Add meta tag to prevent indexing
    const metaNoIndex = document.createElement('meta');
    metaNoIndex.name = 'robots';
    metaNoIndex.content = 'noindex, nofollow';
    document.head.appendChild(metaNoIndex);

    // Redirect to home after 2 seconds
    const timer = setTimeout(() => {
      window.location.href = "/";
    }, 2000);

    return () => {
      clearTimeout(timer);
      // Remove meta tag on cleanup
      if (document.head.contains(metaNoIndex)) {
        document.head.removeChild(metaNoIndex);
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center max-w-md mx-auto p-6">
        <h1 className="text-6xl font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Stranica nije pronađena
        </h2>
        <p className="text-muted-foreground">
          Bit ćete automatski preusmjereni na početnu stranicu za 3 sekunde.
        </p>
        
        <div className="mt-8 text-sm text-muted-foreground">
          <p>Malonogometni turnir Podstrana 2025</p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
