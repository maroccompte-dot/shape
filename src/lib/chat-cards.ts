import { whatsappLink } from "@/lib/constants";
import { PACKS, type PackId } from "@/lib/packs";

export type ChatCard =
  | { type: "rib"; bank: "attijari" | "cih"; packId: PackId }
  | { type: "order"; url: string }
  | { type: "whatsapp"; url: string };

const TOKEN = /\[\[(RIB|ORDER|WHATSAPP):([^\]]*)\]\]/g;
const clean = (value?: string) =>
  value && value.trim() !== "-" ? value.trim().slice(0, 200) : "";

/** Remplace les balises [[…]] écrites par l'assistant par des cartes. */
export function parseReply(raw: string): { reply: string; cards: ChatCard[] } {
  const cards = new Map<ChatCard["type"], ChatCard>();

  for (const [, kind, body] of raw.matchAll(TOKEN)) {
    const parts = body.split("|").map((p) => p.trim());
    if (kind === "WHATSAPP") {
      const summary = clean(body) || "Demande d'aide";
      cards.set("whatsapp", {
        type: "whatsapp",
        url: whatsappLink(`Bonjour Shape,\n${summary}`),
      });
      continue;
    }
    const pack = PACKS.find((p) => p.id === parts[kind === "RIB" ? 1 : 0]);
    if (!pack) continue;
    if (kind === "RIB") {
      const bank = parts[0] === "cih" ? "cih" : "attijari";
      cards.set("rib", { type: "rib", bank, packId: pack.id });
    } else {
      const [, device, app, mac, payment] = parts.map(clean);
      const lines = [
        "Nouvelle commande Shape",
        `Pack : ${pack.name} (${pack.priceDhs} DH)`,
        device && `Appareil : ${device}`,
        app && `Application : ${app}`,
        mac && `Adresse MAC : ${mac}`,
        payment && `Virement : ${payment}`,
        "Je joins le reçu du virement.",
      ];
      cards.set("order", {
        type: "order",
        url: whatsappLink(lines.filter(Boolean).join("\n")),
      });
    }
  }

  const reply = raw
    .replace(/\[\[[^\]]*\]\]/g, "")
    .replace(/\*\*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { reply, cards: [...cards.values()] };
}
