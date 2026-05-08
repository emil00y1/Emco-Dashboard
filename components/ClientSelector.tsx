"use client";

import { type ClockifyClient } from "@/lib/clockify";

interface ClientSelectorProps {
  clients: ClockifyClient[];
  selectedClientId: string;
  onChange: (clientId: string) => void;
  loading?: boolean;
}

export default function ClientSelector({
  clients,
  selectedClientId,
  onChange,
  loading,
}: ClientSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-stone-400 font-light whitespace-nowrap">
        Klient
      </label>
      <select
        value={selectedClientId}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading}
        className="px-3 py-1.5 bg-white border border-stone-200 rounded-md text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 disabled:opacity-50 transition-all min-w-[160px]"
      >
        <option value="">Alle klienter</option>
        {clients.map((client) => (
          <option key={client.id} value={client.id}>
            {client.name}
          </option>
        ))}
      </select>
    </div>
  );
}
