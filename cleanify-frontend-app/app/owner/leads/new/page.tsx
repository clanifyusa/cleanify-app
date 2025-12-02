"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type QuoteResponse = {
  finalPrice: number;
  estimatedHours: number;
};

const SERVICE_TYPES = [
  { value: "Standard", label: "Standard" },
  { value: "Deep", label: "Deep clean" },
  { value: "MoveInOut", label: "Move in / out" },
];

const FREQUENCIES = [
  { value: "OneTime", label: "One-time" },
  { value: "Weekly", label: "Weekly" },
  { value: "BiWeekly", label: "Every 2 weeks" },
  { value: "Monthly", label: "Monthly" },
];

export default function NewLeadSmartQuotePage() {
  const [sqft, setSqft] = useState<string>("");
  const [bedrooms, setBedrooms] = useState<string>("");
  const [bathrooms, setBathrooms] = useState<string>("");
  const [serviceType, setServiceType] = useState<string>("Standard");
  const [frequency, setFrequency] = useState<string>("OneTime");

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleQuoteCalculation(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const sqftNumber = Number(sqft || 0);
    const bedroomsNumber = Number(bedrooms || 0);
    const bathroomsNumber = Number(bathrooms || 0);

    if (!sqftNumber || sqftNumber <= 0) {
      setError("Enter the approximate square feet.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/pricing/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sqft: sqftNumber,
          bedrooms: bedroomsNumber,
          bathrooms: bathroomsNumber,
          type: serviceType,
          frequency,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to calculate quote.");
      }

      const data = (await res.json()) as QuoteResponse;
      setQuote(data);
    } catch (err: any) {
      setError("Could not calculate. Try again.");
      setQuote(null);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClear() {
    setSqft("");
    setBedrooms("");
    setBathrooms("");
    setServiceType("Standard");
    setFrequency("OneTime");
    setQuote(null);
    setError(null);
  }

  function formatPrice(value?: number) {
    if (!value || Number.isNaN(value)) return "$0";
    return value.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    });
  }

  const displayedPrice = quote ? formatPrice(quote.finalPrice) : formatPrice(0);
  const displayedHours = quote ? quote.estimatedHours.toFixed(1) : "--";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#5b3bff] via-[#9f5bff] to-[#02d2ff] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl flex items-center justify-center">
        <div className="relative w-[380px] max-w-full">
          <div className="pointer-events-none absolute inset-x-6 -top-8 h-40 rounded-[32px] bg-white/10 blur-2xl" />

          <div className="relative rounded-[40px] border border-white/25 bg-white/10 backdrop-blur-2xl shadow-[0_30px_80px_rgba(0,0,0,0.55)] overflow-hidden">
            <div className="px-6 pt-5 pb-2 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-[0.25em] text-white/70 uppercase">
                Cleanify
              </span>
              <span className="text-[11px] text-white/60">Smart quote</span>
            </div>

            <div className="px-6 pb-4">
              <Card className="bg-white/10 border-white/20 rounded-[30px] shadow-[0_18px_40px_rgba(0,0,0,0.4)]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-normal text-white/70">
                    Quote total
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-3xl font-semibold tracking-tight">
                        {displayedPrice}
                      </div>
                      <div className="mt-1 text-[11px] text-white/65">
                        Hours: {displayedHours}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="rounded-full bg-white/15 px-3 py-1 text-[11px] text-white/80 text-center">
                        {serviceType}
                      </div>
                      <div className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/70 text-center">
                        {frequency}
                      </div>
                    </div>
                  </div>
                  {error && (
                    <div className="rounded-2xl bg-red-500/15 border border-red-400/50 px-3 py-2 text-[11px] text-red-50">
                      {error}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="mt-4 rounded-[26px] bg-white/12 border border-white/15 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
                <div className="px-4 pt-3 pb-1 flex items-center justify-between">
                  <div className="text-[13px] font-medium text-white">
                    Quick inputs
                  </div>
                  <div className="h-7 w-16 rounded-full bg-white/15 text-[10px] flex items-center justify-center text-white/70">
                    New lead
                  </div>
                </div>

                <form
                  onSubmit={handleQuoteCalculation}
                  className="px-4 pb-4 pt-1 space-y-3"
                  noValidate
                >
                  <div className="space-y-1">
                    <Label htmlFor="sqft" className="text-xs">
                      Square feet
                    </Label>
                    <Input
                      id="sqft"
                      type="number"
                      min={0}
                      inputMode="numeric"
                      placeholder="1800"
                      value={sqft}
                      onChange={(e) => setSqft(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="bedrooms" className="text-xs">
                        Beds
                      </Label>
                      <Input
                        id="bedrooms"
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="3"
                        value={bedrooms}
                        onChange={(e) => setBedrooms(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="bathrooms" className="text-xs">
                        Baths
                      </Label>
                      <Input
                        id="bathrooms"
                        type="number"
                        min={0}
                        inputMode="numeric"
                        placeholder="2"
                        value={bathrooms}
                        onChange={(e) => setBathrooms(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Service</Label>
                    <Select
                      value={serviceType}
                      onValueChange={(value) => setServiceType(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        {SERVICE_TYPES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Frequency</Label>
                    <Select
                      value={frequency}
                      onValueChange={(value) => setFrequency(value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCIES.map((f) => (
                          <SelectItem key={f.value} value={f.value}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Button
                      type="submit"
                      className="flex-1 h-11 rounded-full text-sm"
                      disabled={isLoading}
                    >
                      {isLoading ? "Calculating..." : "Get quote"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-full text-sm px-4"
                      onClick={handleClear}
                      disabled={isLoading}
                    >
                      Reset
                    </Button>
                  </div>
                </form>
              </div>
            </div>

            <div className="px-6 pb-4 pt-1 border-t border-white/10 bg-black/20 backdrop-blur-xl">
              <div className="flex items-center justify-between text-[11px] text-white/60">
                <div className="flex flex-col items-center gap-1 flex-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/12 flex items-center justify-center text-[12px]">
                    H
                  </div>
                  <span>Home</span>
                </div>
                <div className="flex flex-col items-center gap-1 flex-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/18 flex items-center justify-center text-[12px]">
                    L
                  </div>
                  <span>Leads</span>
                </div>
                <div className="flex flex-col items-center gap-1 flex-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/12 flex items-center justify-center text-[12px]">
                    S
                  </div>
                  <span>Schedule</span>
                </div>
                <div className="flex flex-col items-center gap-1 flex-1">
                  <div className="h-7 w-7 rounded-2xl bg-white/12 flex items-center justify-center text-[12px]">
                    C
                  </div>
                  <span>Clients</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
