"use client";

import { useState, useCallback } from "react";
import useSWR from "swr";
import { startOfISOWeek, endOfISOWeek, addWeeks, subWeeks, formatISO } from "date-fns";
import WeekNavigator from "./WeekNavigator";
import ClientSelector from "./ClientSelector";
import TimeTable from "./TimeTable";
import type { ClockifyClient } from "@/lib/clockify";
import type { WeekReport } from "@/app/api/clockify/report/route";
import { APP_NAME } from "@/lib/config";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Fetch failed");
    return res.json();
  });

export default function Dashboard() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedClientId, setSelectedClientId] = useState("");

  const { data: clients, isLoading: clientsLoading } = useSWR<ClockifyClient[]>(
    "/api/clockify/clients",
    fetcher
  );

  const weekStart = startOfISOWeek(currentDate);
  const weekEnd = endOfISOWeek(currentDate);
  const startISO = formatISO(weekStart);
  const endISO = formatISO(weekEnd);

  const reportKey = `/api/clockify/report?start=${encodeURIComponent(startISO)}&end=${encodeURIComponent(endISO)}${selectedClientId ? `&clientId=${selectedClientId}` : ""}`;

  const { data: report, isLoading: reportLoading, error: reportError } = useSWR<WeekReport>(
    reportKey,
    fetcher,
    { keepPreviousData: true }
  );

  const handlePrev = useCallback(() => {
    setCurrentDate((d) => subWeeks(d, 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentDate((d) => addWeeks(d, 1));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Top navigation */}
      <header className="bg-stone-900 text-white">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="font-serif text-xl font-light tracking-tight text-white">
            {APP_NAME}
          </h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-stone-400 hover:text-white transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-light">Log ud</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Controls row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <WeekNavigator
            date={currentDate}
            onPrev={handlePrev}
            onNext={handleNext}
          />

          <ClientSelector
            clients={clients || []}
            selectedClientId={selectedClientId}
            onChange={setSelectedClientId}
            loading={clientsLoading}
          />
        </div>

        {/* Report table */}
        <TimeTable
          report={report ?? null}
          loading={reportLoading}
          error={reportError ? "Kunne ikke hente timedata. Tjek din Clockify API-nøgle." : null}
        />
      </main>
    </div>
  );
}
