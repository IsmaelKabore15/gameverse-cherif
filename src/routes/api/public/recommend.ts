import { createFileRoute } from "@tanstack/react-router";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

// Conseiller IA : reçoit la description du client, renvoie des IDs de produits du catalogue.
export const Route = createFileRoute("/api/public/recommend")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let demande = "";
        try {
          const body = (await request.json()) as { demande?: unknown };
          demande = typeof body.demande === "string" ? body.demande.trim().slice(0, 500) : "";
        } catch { /* corps invalide */ }
        if (demande.length < 3) return Response.json({ error: "Décris ce que tu cherches." }, { status: 400 });

        // Catalogue public lu côté serveur (on ne fait pas confiance au navigateur)
        const url = process.env["SUPABASE_URL"]!;
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const rep = await fetch(`${url}/rest/v1/products?select=id,nom,categorie,prix,description,disponible`, { headers: { apikey: key } });
        if (!rep.ok) return Response.json({ error: "Catalogue indisponible." }, { status: 502 });
        const produits = (await rep.json()) as Array<{ id: number; nom: string; categorie: string; prix: number; description: string; disponible: boolean }>;
        const catalogue = produits.map((p) => `${p.id}|${p.nom}|${p.categorie}|${p.prix} FCFA|${p.disponible ? "en stock" : "rupture"}|${p.description.slice(0, 120)}`).join("\n");

        try {
          const res = await generateResponse({
            model: "openai/gpt-6.1-terra",
            instructions:
              "Tu es le conseiller de la boutique gaming « Univers de Jeux chez Scherif » à Abidjan. À partir du catalogue (id|nom|catégorie|prix|stock|description), choisis 1 à 4 produits pertinents pour la demande du client, en privilégiant ceux en stock et en respectant son budget. Réponds UNIQUEMENT en JSON : {\"message\":\"courte phrase en français\",\"ids\":[nombres]}. N'invente aucun produit.",
            input: `Catalogue :\n${catalogue}\n\nDemande du client : ${demande}`,
          });
          let texte = "";
          for (const item of (res as { output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> }).output ?? []) {
            if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") texte += c.text ?? "";
          }
          const json = JSON.parse(texte.slice(texte.indexOf("{"), texte.lastIndexOf("}") + 1)) as { message?: string; ids?: unknown[] };
          const valides = new Set(produits.map((p) => Number(p.id)));
          const ids = (json.ids ?? []).map(Number).filter((n) => valides.has(n)).slice(0, 4);
          return Response.json({ message: json.message ?? "", ids });
        } catch (e) {
          const status = e instanceof GatewayError && e.httpStatus === 429 ? 429 : 500;
          return Response.json({ error: "Le conseiller est momentanément indisponible, réessaie plus tard." }, { status });
        }
      },
    },
  },
});
