import Link from "next/link";

const PAGE_LABELS: Record<string, string> = {
  "/abonnement-iptv": "la page Abonnement",
  "/installation-tutoriels": "la page Installation",
  "/test-connexion-serveur": "la page Test réseau",
  "/remboursement": "la page Remboursement",
  "/contact": "la page Contact",
  "/faq": "la FAQ",
};

const PATHS = new RegExp(`(${Object.keys(PAGE_LABELS).join("|")})(?![\\w/-])`);

/** Affiche un texte en transformant les chemins internes (/faq…) en liens. */
export function LinkedText({ text }: { text: string }) {
  return text.split(PATHS).map((part, i) =>
    PAGE_LABELS[part] ? (
      <Link key={i} href={part} className="font-semibold text-teal underline">
        {PAGE_LABELS[part]}
      </Link>
    ) : (
      part
    )
  );
}
