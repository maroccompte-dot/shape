"use client";

import { useMemo, useState } from "react";
import {
  Apple,
  Box,
  CheckCircle2,
  Monitor,
  Smartphone,
  Tv,
} from "lucide-react";
import Link from "next/link";
import { DEVICE_LABELS, GUIDES, type DeviceId } from "@/lib/install-guides";

const DEVICES: {
  id: DeviceId;
  icon: typeof Tv;
}[] = [
  { id: "lg", icon: Tv },
  { id: "samsung", icon: Tv },
  { id: "android", icon: Monitor },
  { id: "xiaomi", icon: Box },
  { id: "formuler", icon: Box },
  { id: "apple", icon: Apple },
  { id: "pc", icon: Smartphone },
];

export function InstantSetupWizard() {
  const [device, setDevice] = useState<DeviceId>("lg");
  const steps = useMemo(() => GUIDES[device], [device]);
  const label = DEVICE_LABELS[device];

  return (
    <section className="glass rounded-2xl border border-border p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold sm:text-2xl">
        Instant Setup Wizard
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Sélectionnez votre appareil exact pour générer un guide d&apos;Installation
        IPTV Smart TV Maroc étape par étape — compatible Shape Pro, Extra et
        Premium.
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {DEVICES.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setDevice(id)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm transition ${
              device === id
                ? "border-teal bg-teal/15 text-white"
                : "border-border bg-black/20 text-muted hover:border-white/20 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {DEVICE_LABELS[id]}
          </button>
        ))}
      </div>

      <div className="mt-8">
        <p className="mb-4 text-sm font-semibold text-teal">
          Configuration {label} — {steps.length} étapes
        </p>
        <ol className="space-y-3">
          {steps.map((step, index) => (
            <li
              key={step}
              className="flex gap-3 rounded-xl border border-border bg-black/25 p-4 animate-float-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple/30 text-xs font-bold text-purple">
                {index + 1}
              </span>
              <p className="text-sm leading-relaxed text-foreground/90">{step}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-black/20 p-4 text-sm">
        <CheckCircle2 className="h-5 w-5 text-success" />
        <span>
          Pas encore d&apos;identifiants ? Souscrivez un{" "}
          <Link href="/abonnement-iptv" className="font-semibold text-teal underline">
            Abonnement IPTV Maroc
          </Link>{" "}
          puis revenez ici.
        </span>
      </div>
    </section>
  );
}
