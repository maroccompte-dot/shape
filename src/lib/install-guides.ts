export type DeviceId =
  | "lg"
  | "samsung"
  | "android"
  | "xiaomi"
  | "formuler"
  | "apple"
  | "pc";

export const DEVICE_LABELS: Record<DeviceId, string> = {
  lg: "LG webOS",
  samsung: "Samsung Tizen",
  android: "Android TV",
  xiaomi: "Xiaomi Mi Box",
  formuler: "Formuler Box",
  apple: "Apple TV / iPhone",
  pc: "Windows / Mac",
};

/** Étapes utilisées par l'assistant d'installation et par le chat. */
export const GUIDES: Record<DeviceId, string[]> = {
  lg: [
    "Ouvrez le Content Store LG et installez « IPTV Smarters » ou « SS IPTV ».",
    "Lancez l'app → Login with Xtream Codes API.",
    "Saisissez l'URL serveur Shape, username et password reçus après commande.",
    "Réglages → Player → Hardware decoder ON, qualité Auto.",
    "Connectez la TV en Ethernet ou Wi-Fi 5 GHz (Maroc Telecom / Inwi / Orange).",
  ],
  samsung: [
    "Installez Smart IPTV ou SS IPTV depuis Apps Samsung.",
    "Notez le Device ID affiché et activez-le si l'app le demande.",
    "Importez la playlist M3U ou les identifiants XC Shape.",
    "Désactivez le mode économie d'énergie agressif dans les paramètres TV.",
    "Préférez Wi-Fi 5 GHz ou câble Ethernet pour le Direct Live.",
  ],
  android: [
    "Installez TiviMate ou IPTV Smarters Pro via Google Play.",
    "Ajoutez un nouvel abonnement → Xtream Codes.",
    "Collez l'hôte Shape + login / mot de passe.",
    "Autorisez le stockage et le réseau ; désactivez l'optimisation batterie.",
    "Dans TiviMate, activez External Player (VLC) si besoin pour le 4K.",
  ],
  xiaomi: [
    "Activez les sources inconnues si vous installez un APK partenaire Shape.",
    "Installez OTT Navigator ou TiviMate.",
    "Configurez le profil XC avec vos accès Shape.",
    "Fixez le DNS box sur 1.1.1.1 ou 8.8.8.8.",
    "Testez un canal HD puis un canal 4K (packs Extra / Premium).",
  ],
  formuler: [
    "Ouvrez MyTVOnline 2 (préinstallé sur Formuler).",
    "Portal → Add Xtream Codes Portal.",
    "Entrez Name = Shape, puis URL / user / pass.",
    "Laissez le buffer sur Normal ; activez Hardware Acceleration.",
    "Redémarrez la box après la première synchro EPG.",
  ],
  apple: [
    "Sur Apple TV : App Store → IPTV Smarters ou GSE Smart IPTV.",
    "Sur iPhone / iPad : même app via l'App Store.",
    "Ajoutez Xtream Codes avec l'URL Shape fournie.",
    "Autorisez le réseau local (iOS) pour un multicast stable.",
    "Une seule session active à la fois sur Extra / Premium.",
  ],
  pc: [
    "Windows : IPTV Smarters Desktop ou VLC + playlist M3U Shape.",
    "macOS : IINA / VLC ou Smarters macOS.",
    "Importez M3U ou XC selon le message WhatsApp d'activation.",
    "Fermez les VPN lointains ; utilisez DNS Cloudflare.",
    "Pour le 4K, vérifiez GPU / décodage matériel activé.",
  ],
};
