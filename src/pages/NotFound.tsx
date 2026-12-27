import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home } from "lucide-react";
import PublicHeader from "@/components/PublicHeader";
import PublicFooter from "@/components/PublicFooter";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main className="relative flex min-h-[60vh] items-center justify-center overflow-hidden bg-gradient-to-br from-background via-accent/20 to-primary/5 p-4">
        <div className="relative w-full max-w-lg">
          <Card className="shadow-medium border-border/50 bg-card/95 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CardTitle className="text-6xl font-bold text-primary mb-2">404</CardTitle>
              <h1 className="text-2xl font-semibold text-foreground">Page Not Found</h1>
            </CardHeader>

            <CardContent className="text-center space-y-6">
              <div className="space-y-2">
                <p className="text-muted-foreground">Oops! The page you're looking for doesn't exist.</p>
                <p className="text-sm text-muted-foreground">
                  You tried to access: <code className="bg-muted px-2 py-1 rounded text-xs">{location.pathname}</code>
                </p>
              </div>

              <Button asChild className="btn-primary">
                <Link to="/">
                  <Home className="mr-2 w-4 h-4" />
                  Back to Home
                </Link>
              </Button>

              <div className="pt-4 border-t">
                <h2 className="font-semibold text-foreground mb-3">Quick Links</h2>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link>
                  <Link to="/blog" className="text-muted-foreground hover:text-primary transition-colors">Blog</Link>
                  <Link to="/resources" className="text-muted-foreground hover:text-primary transition-colors">Resources</Link>
                  <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default NotFound;