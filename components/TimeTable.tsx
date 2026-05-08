"use client";

import { formatDuration } from "@/lib/clockify";
import { DEFAULT_RATE } from "@/lib/config";
import type { WeekReport } from "@/app/api/clockify/report/route";

interface TimeTableProps {
  report: WeekReport | null;
  loading: boolean;
  error: string | null;
}

function formatCost(seconds: number): string {
  const cost = Math.round((seconds / 3600) * DEFAULT_RATE);
  return `${cost.toLocaleString("da-DK")} kr`;
}

export default function TimeTable({ report, loading, error }: TimeTableProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-stone-400">
          <div className="w-4 h-4 border-2 border-stone-200 border-t-stone-400 rounded-full animate-spin" />
          <span className="text-sm font-light">Henter timedata…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    );
  }

  if (!report || report.projects.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-stone-300 font-light text-sm">
          Ingen timer registreret denne uge
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {report.projects.map((project) => (
        <div key={project.projectId}>
          {/* Project header */}
          <div className="mb-2">
            <h3 className="font-serif text-base font-light text-stone-900 tracking-tight">
              {project.projectName}
            </h3>
          </div>

          {/* Task rows */}
          <div className="border border-stone-100 rounded-lg overflow-hidden">
            <table className="w-full">
              <tbody>
                {project.tasks.map((task, i) => (
                  <tr
                    key={i}
                    className="border-b border-stone-50 last:border-0 hover:bg-stone-50/80 transition-colors duration-100"
                  >
                    <td className="px-4 py-3 text-sm text-stone-600 font-light">
                      <span className="text-stone-300 mr-2">└</span>
                      {task.description}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-500 font-mono text-right whitespace-nowrap">
                      {formatDuration(task.totalSeconds)}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-400 text-right whitespace-nowrap w-24">
                      {formatCost(task.totalSeconds)}
                    </td>
                  </tr>
                ))}

                {/* Project subtotal */}
                <tr className="bg-stone-50 border-t border-stone-100">
                  <td className="px-4 py-2.5 text-xs font-medium text-stone-400 uppercase tracking-wider">
                    Subtotal
                  </td>
                  <td className="px-4 py-2.5 text-sm font-medium text-stone-700 font-mono text-right whitespace-nowrap">
                    {formatDuration(project.totalSeconds)}
                  </td>
                  <td className="px-4 py-2.5 text-sm font-medium text-indigo-600 text-right whitespace-nowrap">
                    {formatCost(project.totalSeconds)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* Weekly total */}
      <div className="pt-4 border-t-2 border-stone-200">
        <div className="flex items-center justify-between">
          <span className="font-serif text-base font-light text-stone-900">
            Ugens total
          </span>
          <div className="flex items-center gap-8">
            <span className="font-mono text-base font-medium text-stone-700">
              {formatDuration(report.totalSeconds)}
            </span>
            <span className="text-base font-medium text-indigo-600">
              {report.totalCost.toLocaleString("da-DK")} kr
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
