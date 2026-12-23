"use client";

import { useState } from "react";
import {
  Activity,
  Gauge,
  Loader2,
  Radio,
  Signal,
} from "lucide-react";
import Link from "next/link";

type LinkType = "fiber" | "adsl" | "4g";

interface Measurement {
  latencyMs: number;
  jitterMs: number;
  downloadMbps: number;
}

interface Result extends Measurement {
  score: number;
  protocol: string;
  quality: string;
  advice: string;
}

/** Fichier aléatoire (3 Mo, incompressible) servi par le CDN du site. */
const TEST_FILE = "/speedtest.bin";
const PING_COUNT = 6;
const MAX_ROUNDS = 3;
const ENOUGH_MS = 2500;
const TIMEOUT_MS = 8000;

async function measureLatency(onStep: (done: number) => void) {
  const samples: number[] = [];
  // Le premier aller-retour ouvre la connexion : il n'est pas compté.
  for (let i = 0; i <= PING_COUNT; i++) {
    const t0 = performance.now();
    const res = await fetch(TEST_FILE, {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (i > 0) samples.push(performance.now() - t0);
    onStep((i + 1) / (PING_COUNT + 1));
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  const latencyMs = (sorted[mid - 1] + sorted[mid]) / 2;
  const gaps = samples.slice(1).map((v, i) => Math.abs(v - samples[i]));
  const jitterMs = gaps.reduce((sum, v) => sum + v, 0) / gaps.length;
  return { latencyMs: Math.round(latencyMs), jitterMs: Math.round(jitterMs) };
}

async function measureDownload(onStep: (done: number) => void) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = performance.now();
  const marks: { t: number; bytes: number }[] = [];
  let bytes = 0;

  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const res = await fetch(TEST_FILE, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        const t = performance.now() - start;
        marks.push({ t, bytes });
        onStep(Math.min(1, t / ENOUGH_MS));
      }
      if (performance.now() - start > ENOUGH_MS) break;
    }
  } catch (error) {
    // Ligne lente : le délai coupe le test, les octets déjà reçus suffisent.
    if (!controller.signal.aborted || marks.length < 2) throw error;
  } finally {
    clearTimeout(timer);
  }

  const last = marks[marks.length - 1];
  // On ignore le premier quart du temps (montée en charge TCP).
  const warm = marks.find((m) => m.t >= last.t / 4) ?? marks[0];
  const from = last.t - warm.t > 50 ? warm : { t: 0, bytes: 0 };
  const mbps = ((last.bytes - from.bytes) * 8) / ((last.t - from.t) * 1000);
  return Math.round(mbps * 10) / 10;
}

function analyse(m: Measurement, link: LinkType): Result {
  const { latencyMs, jitterMs, downloadMbps: mbps } = m;
  let quality: string;
  let protocol: string;
  let advice: string;

  if (mbps >= 25) {
    quality = "4K UHD";
    protocol = "HLS adaptatif, buffer court";
    advice =
      "Débit suffisant pour le 4K. Les packs Extra et Premium proposent la 4K.";
  } else if (mbps >= 10) {
    quality = "Full HD 1080p";
    protocol = "HLS adaptatif";
    advice =
      "Débit adapté au Full HD, mais trop juste pour une 4K stable (25 Mbps conseillés).";
  } else if (mbps >= 5) {
    quality = "HD 720p";
    protocol = "HLS adaptatif, buffer étendu";
    advice =
      "Restez en HD et évitez les téléchargements pendant le direct. Pack Pro suffisant.";
  } else {
    quality = "SD";
    protocol = "HLS adaptatif, buffer étendu";
    advice =
      "Débit trop faible pour une HD stable. Rapprochez-vous de la box ou passez en Ethernet, puis relancez le test avant de souscrire.";
  }

  if (latencyMs >= 150 || jitterMs >= 40) {
    advice +=
      " La connexion est irrégulière : essayez le Wi-Fi 5 GHz ou un câble Ethernet.";
  }
  if (link === "4g") {
    advice +=
      " En 4G / 5G, le débit varie selon l'heure et la couverture : refaites le test le soir.";
  }

  const score =
    (mbps >= 25 ? 50 : mbps >= 10 ? 38 : mbps >= 5 ? 22 : 8) +
    (latencyMs < 80 ? 25 : latencyMs < 150 ? 17 : 8) +
    (jitterMs < 15 ? 25 : jitterMs < 40 ? 15 : 5);

  return { ...m, score, protocol, quality, advice };
}

export function LiveNetworkDiagnostic() {
  const [link, setLink] = useState<LinkType>("fiber");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  async function runTest() {
    setRunning(true);
    setResult(null);
    setFailed(false);
    setProgress(0);
    try {
      const ping = await measureLatency((p) => setProgress(p * 30));
      const downloadMbps = await measureDownload((p) =>
        setProgress(30 + p * 70)
      );
      setResult(analyse({ ...ping, downloadMbps }, link));
      setProgress(100);
    } catch {
      setFailed(true);
      setProgress(0);
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="glass rounded-2xl border border-border p-6 sm:p-8">
      <div className="mb-6 flex items-start gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal/20 text-teal">
          <Activity className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">
            Live Network Diagnostic
          </h2>
          <p className="mt-1 text-sm text-muted">
            Mesure réelle de la latence et du débit entre votre appareil et notre
            site. Le test télécharge jusqu&apos;à 9 Mo.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block font-semibold">Type de liaison</span>
          <select
            value={link}
            onChange={(e) => setLink(e.target.value as LinkType)}
            className="w-full rounded-xl border border-border bg-black/40 px-3 py-2.5 text-foreground outline-none focus:border-teal"
          >
            <option value="fiber">Fibre FTTH</option>
            <option value="adsl">ADSL</option>
            <option value="4g">4G / 5G mobile</option>
          </select>
        </label>
      </div>

      <button
        type="button"
        disabled={running}
        onClick={runTest}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-[#042f2e] disabled:opacity-60"
      >
        {running ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Gauge className="h-4 w-4" />
        )}
        {running ? "Diagnostic en cours…" : "Lancer le test"}
      </button>

      {running || progress > 0 ? (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-teal to-sky-400 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : null}

      {failed ? (
        <p role="alert" className="mt-4 text-sm text-amber-200">
          Le test n&apos;a pas abouti. Vérifiez votre connexion, puis relancez-le.
        </p>
      ) : null}

      {result ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-black/30 p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
              <Signal className="h-3.5 w-3.5" /> Latence
            </p>
            <p className="mt-1 font-display text-2xl font-bold">
              {result.latencyMs} ms
            </p>
          </div>
          <div className="rounded-xl border border-border bg-black/30 p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
              <Gauge className="h-3.5 w-3.5" /> Débit mesuré
            </p>
            <p className="mt-1 font-display text-2xl font-bold">
              {result.downloadMbps} Mbps
            </p>
          </div>
          <div className="rounded-xl border border-border bg-black/30 p-4">
            <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
              <Radio className="h-3.5 w-3.5" /> Score stabilité
            </p>
            <p className="mt-1 font-display text-2xl font-bold">{result.score}/100</p>
          </div>
          <div className="sm:col-span-3 rounded-xl border border-teal/40 bg-teal/10 p-5">
            <p className="text-sm">
              <strong>Qualité recommandée :</strong> {result.quality}
            </p>
            <p className="mt-1 text-sm">
              <strong>Protocole optimal :</strong> {result.protocol}
            </p>
            <p className="mt-2 text-sm text-foreground/85">{result.advice}</p>
            <p className="mt-3 text-sm">
              Gigue (jitter) mesurée : {result.jitterMs} ms —{" "}
              <Link href="/abonnement-iptv" className="font-semibold text-teal underline">
                voir les packs
              </Link>
              .
            </p>
            <p className="mt-3 text-xs text-muted">
              Mesure faite vers l&apos;hébergement de shape.ma, pas vers les
              serveurs IPTV : elle évalue votre ligne, pas un flux en direct.
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
