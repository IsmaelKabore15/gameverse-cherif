import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Univers de Jeux chez Scherif — Boutique gaming à Abidjan" },
      {
        name: "description",
        content:
          "Consoles, manettes, casques, claviers, souris et jeux vidéo : tout l'univers gaming chez Univers de Jeux chez Scherif.",
      },
      { property: "og:title", content: "Univers de Jeux chez Scherif — Boutique gaming à Abidjan" },
      {
        property: "og:description",
        content: "Consoles, manettes, casques, claviers, souris et jeux vidéo : tout l'univers gaming chez Univers de Jeux chez Scherif.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// Le site est écrit en HTML/CSS/JS pur dans le dossier public/.
// Cette route redirige simplement "/" vers public/index.html.
function Index() {
  useEffect(() => {
    window.location.replace("/index.html");
  }, []);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <p className="text-sm text-muted-foreground">Chargement de Univers de Jeux chez Scherif…</p>
    </div>
  );
}
