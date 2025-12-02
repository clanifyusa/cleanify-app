"use client";

import React, { useEffect, useState } from "react";
import {
  SlidersHorizontal,
  Save,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

type PricingConfig = {
  baseRatePerSqft: number;
  bathroomFee: number;
  sqftPerHour: number;
  hoursPerBedroom: number;
  hoursPerBathroom: number;
  minEstimatedHours: number;
  serviceMultipliers: Record<string, number>;
  minPrices: Record<string, number>;
  frequencyDiscounts: Record<string, number>;
};

type Status = "idle" | "loading" | "saving" | "success" | "error";

const PRICING_ENDPOINT = "http://localhost:4000/api/settings/pricing";

export default function OwnerPricingPage() {
  const [config, setConfig] = useState<PricingConfig | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  // Carrega config ao abrir a página
  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    try {
      setStatus("loading");
      setError(null);

      const res = await fetch(PRICING_ENDPOINT, { method: "GET" });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as PricingConfig;
      setConfig(data);
      setStatus("idle");
    } catch (err: any) {
      console.error("[Pricing] Failed to load config", err);
      setError("Falha ao carregar regras de preço. Confira se o backend está rodando em :4000.");
      setStatus("error");
    }
  }

  function updateField(field: keyof PricingConfig, value: number) {
    if (!config) return;
    setConfig({
      ...config,
      [field]: value,
    });
  }

  function updateServiceMultiplier(key: string, value: number) {
    if (!config) return;
    setConfig({
      ...config,
      serviceMultipliers: {
        ...config.serviceMultipliers,
        [key]: value,
      },
    });
  }

  function updateFrequencyDiscount(key: string, value: number) {
    if (!config) return;
    setConfig({
      ...config,
      frequencyDiscounts: {
        ...config.frequencyDiscounts,
        [key]: value,
      },
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;

    try {
      setStatus("saving");
      setError(null);

      const res = await fetch(PRICING_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const updated = (await res.json()) as PricingConfig;
      setConfig(updated);
      setStatus("success");

      // Volta para idle depois de alguns segundos
      setTimeout(() => {
        setStatus("idle");
      }, 2500);
    } catch (err: any) {
      console.error("[Pricing] Failed to save config", err);
      setError("Erro ao salvar regras. Verifique o backend ou tente novamente.");
      setStatus("error");
    }
  }

  const isLoading = status === "loading";
  const isSaving = status === "saving";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800/80 shadow-lg shadow-sky-500/20">
              <SlidersHorizontal className="h-6 w-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-50 sm:text-2xl">
                Pricing Management Dashboard
              </h1>
              <p className="text-xs text-slate-400 sm:text-sm">
                Ajuste em tempo real as regras que alimentam o motor de{" "}
                <span className="font-medium text-sky-300">Smart Quoting</span>.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-400 shadow-lg shadow-slate-950/60 sm:text-sm">
            <div className="font-medium text-slate-300">Bloco 3 · Owner Control Panel</div>
            <div className="text-[11px] text-slate-500 sm:text-xs">
              Regra 3.3 – Auto-Quoting · Configuração dinâmica
            </div>
          </div>
        </header>

        {/* Status / Alertas */}
        <div className="space-y-3">
          {status === "success" && (
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100 shadow shadow-emerald-900/60">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-400" />
              <div>
                <div className="font-medium">Regras salvas com sucesso.</div>
                <div className="text-xs text-emerald-200/80">
                  O próximo cálculo de orçamento já usará esses valores.
                </div>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/50 px-3 py-2 text-sm text-red-50 shadow shadow-red-900/60">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-none text-red-400" />
              <div>
                <div className="font-medium">Algo deu errado.</div>
                <div className="text-xs text-red-100/90">
                  {error ??
                    "Não foi possível carregar ou salvar as regras. Confira se o backend está rodando em http://localhost:4000."}
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-300 shadow shadow-slate-950/70">
              <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
              Carregando configurações de preço...
            </div>
          )}
        </div>

        {/* Conteúdo principal */}
        <form
          onSubmit={handleSave}
          className="grid gap-6 rounded-3xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-2xl shadow-slate-950/70 sm:p-6 lg:grid-cols-[2fr,3fr]"
        >
          {/* Coluna esquerda – visão geral */}
          <section className="flex flex-col gap-4 border-b border-slate-800/70 pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-100 sm:text-base">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-900/70 text-[11px] font-semibold text-sky-200 ring-1 ring-sky-500/40">
                  1
                </span>
                Estrutura base do preço
              </h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Define quanto você cobra por <span className="font-medium">m²</span> e
                por <span className="font-medium">banheiro</span>.{" "}
                <span className="text-sky-300">Esses valores impactam 100% dos orçamentos.</span>
              </p>
            </div>

            <div className="grid gap-4">
              {/* Base Rate */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  BASE_RATE_PER_SQFT
                  <span className="ml-1 text-[11px] font-normal text-slate-500">
                    (US$ / sqft)
                  </span>
                </label>
                <div className="flex items-center gap-2 rounded-2xl bg-slate-950/60 px-3 py-2.5 ring-1 ring-slate-800/90 focus-within:ring-sky-500/60">
                  <span className="text-xs text-slate-500">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    className="h-7 w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
                    value={config?.baseRatePerSqft ?? ""}
                    onChange={(e) =>
                      updateField("baseRatePerSqft", parseFloat(e.target.value || "0"))
                    }
                    disabled={isLoading || isSaving || !config}
                    placeholder="0.15"
                  />
                </div>
              </div>

              {/* Bathroom Fee */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  BATHROOM_FEE
                  <span className="ml-1 text-[11px] font-normal text-slate-500">
                    (US$ por banheiro)
                  </span>
                </label>
                <div className="flex items-center gap-2 rounded-2xl bg-slate-950/60 px-3 py-2.5 ring-1 ring-slate-800/90 focus-within:ring-sky-500/60">
                  <span className="text-xs text-slate-500">$</span>
                  <input
                    type="number"
                    step="1"
                    min={0}
                    className="h-7 w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
                    value={config?.bathroomFee ?? ""}
                    onChange={(e) =>
                      updateField("bathroomFee", parseFloat(e.target.value || "0"))
                    }
                    disabled={isLoading || isSaving || !config}
                    placeholder="25"
                  />
                </div>
              </div>

              <div className="mt-1 rounded-2xl bg-slate-950/50 px-3 py-2 text-[11px] text-slate-400 ring-1 ring-slate-800/80">
                <p>
                  <span className="font-medium text-sky-300">Dica:</span> use{" "}
                  <span className="font-mono text-sky-200">0.15</span> para
                  residenciais e suba esse valor para{" "}
                  <span className="font-medium">Airbnb / Deep Clean</span>.
                </p>
              </div>
            </div>

            <div className="mt-2 border-t border-slate-800/80 pt-3">
              <h3 className="mb-1 text-xs font-semibold text-slate-200">
                Tempo estimado (horas)
              </h3>
              <p className="text-[11px] text-slate-400">
                Esses parâmetros são usados para estimar a duração do job:
              </p>
              <ul className="mt-1 space-y-1 text-[11px] text-slate-400">
                <li>
                  • <span className="font-mono text-slate-200">SQFT_PER_HOUR</span>:{" "}
                  {config?.sqftPerHour ?? 400} sqft/h
                </li>
                <li>
                  • <span className="font-mono text-slate-200">HOURS_PER_BEDROOM</span>:{" "}
                  {config?.hoursPerBedroom ?? 0.25} h/bed
                </li>
                <li>
                  • <span className="font-mono text-slate-200">HOURS_PER_BATHROOM</span>:{" "}
                  {config?.hoursPerBathroom ?? 0.5} h/bath
                </li>
                <li>
                  • <span className="font-mono text-slate-200">MIN_ESTIMATED_HOURS</span>:{" "}
                  {config?.minEstimatedHours ?? 2} h mín.
                </li>
              </ul>
            </div>
          </section>

          {/* Coluna direita – Regra de serviço e frequências */}
          <section className="flex flex-col gap-5 lg:pl-2">
            {/* Service Multipliers */}
            <div className="space-y-3 rounded-2xl bg-slate-950/60 p-3 ring-1 ring-slate-800/80">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                  SERVICE_MULTIPLIERS
                </h2>
                <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-400 ring-1 ring-slate-700/80">
                  Impacta preço e horas
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Multiplicadores aplicados sobre a base para cada tipo de serviço.
              </p>

              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                <MultiplierField
                  label="Standard"
                  code="standard"
                  value={config?.serviceMultipliers?.standard ?? 1}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateServiceMultiplier("standard", v)}
                />
                <MultiplierField
                  label="Deep Clean"
                  code="deepclean"
                  value={config?.serviceMultipliers?.deepclean ?? 1.5}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateServiceMultiplier("deepclean", v)}
                />
                <MultiplierField
                  label="Move-In/Out"
                  code="moveinout"
                  value={config?.serviceMultipliers?.moveinout ?? 2}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateServiceMultiplier("moveinout", v)}
                />
              </div>
            </div>

            {/* Frequency discounts */}
            <div className="space-y-3 rounded-2xl bg-slate-950/60 p-3 ring-1 ring-slate-800/80">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-100 sm:text-base">
                  FREQUENCY_DISCOUNTS
                </h2>
                <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-400 ring-1 ring-slate-700/80">
                  Desconto sobre o valor final
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Use valores entre <span className="font-mono text-slate-200">0</span> e{" "}
                <span className="font-mono text-slate-200">0.5</span>, onde{" "}
                <span className="font-mono text-slate-200">0.2</span> = 20% de desconto.
              </p>

              <div className="mt-2 grid gap-3 sm:grid-cols-3">
                <DiscountField
                  label="Weekly"
                  code="weekly"
                  value={config?.frequencyDiscounts?.weekly ?? 0.2}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateFrequencyDiscount("weekly", v)}
                />
                <DiscountField
                  label="Bi-Weekly"
                  code="biweekly"
                  value={config?.frequencyDiscounts?.biweekly ?? 0.15}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateFrequencyDiscount("biweekly", v)}
                />
                <DiscountField
                  label="Monthly"
                  code="monthly"
                  value={config?.frequencyDiscounts?.monthly ?? 0.05}
                  disabled={isLoading || isSaving || !config}
                  onChange={(v) => updateFrequencyDiscount("monthly", v)}
                />
              </div>
            </div>

            {/* Botões */}
            <div className="mt-1 flex flex-col-reverse gap-2 border-t border-slate-800/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-[11px] text-slate-500">
                Toda alteração aqui afeta:
                <span className="ml-1 font-medium text-sky-300">
                  /owner/leads/new · Smart Quoting
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadConfig}
                  disabled={isLoading || isSaving}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 shadow shadow-slate-950/60 transition hover:border-slate-500 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  Recarregar
                </button>

                <button
                  type="submit"
                  disabled={isLoading || isSaving || !config}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sky-500 px-4 py-1.5 text-xs font-semibold text-slate-950 shadow-lg shadow-sky-500/40 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {isSaving ? "Salvando..." : "Salvar Regras"}
                </button>
              </div>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  code: string;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

function MultiplierField({ label, code, value, disabled, onChange }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-medium text-slate-300">
        {label}
        <span className="ml-1 text-[10px] font-normal text-slate-500">({code})</span>
      </label>
      <div className="flex items-center gap-2 rounded-2xl bg-slate-950/60 px-3 py-2 ring-1 ring-slate-800/90 focus-within:ring-sky-500/60">
        <span className="text-xs text-slate-500">x</span>
        <input
          type="number"
          step="0.1"
          min={0}
          className="h-7 w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(parseFloat(e.target.value || "0"))}
          disabled={disabled}
          placeholder="1.0"
        />
      </div>
    </div>
  );
}

function DiscountField({ label, code, value, disabled, onChange }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-medium text-slate-300">
        {label}
        <span className="ml-1 text-[10px] font-normal text-slate-500">({code})</span>
      </label>
      <div className="flex items-center gap-2 rounded-2xl bg-slate-950/60 px-3 py-2 ring-1 ring-slate-800/90 focus-within:ring-sky-500/60">
        <span className="text-xs text-slate-500">%</span>
        <input
          type="number"
          step="0.01"
          min={0}
          max={0.9}
          className="h-7 w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(parseFloat(e.target.value || "0"))}
          disabled={disabled}
          placeholder="0.20"
        />
      </div>
    </div>
  );
}
