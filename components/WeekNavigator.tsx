"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { getISOWeek, getYear, startOfISOWeek, endOfISOWeek, format } from "date-fns";
import { da } from "date-fns/locale";

interface WeekNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
}

export default function WeekNavigator({ date, onPrev, onNext }: WeekNavigatorProps) {
  const weekNumber = getISOWeek(date);
  const year = getYear(date);
  const weekStart = startOfISOWeek(date);
  const weekEnd = endOfISOWeek(date);

  const startLabel = format(weekStart, "d. MMM", { locale: da });
  const endLabel = format(weekEnd, "d. MMM yyyy", { locale: da });

  return (
    <div className="flex items-center gap-4">
      <button
        onClick={onPrev}
        className="p-1.5 rounded-md hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition-colors"
        aria-label="Forrige uge"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div className="text-center min-w-[220px]">
        <div className="font-serif text-lg font-light text-stone-900 leading-tight">
          Uge {weekNumber} &mdash; {year}
        </div>
        <div className="text-xs text-stone-400 font-light mt-0.5">
          {startLabel} &ndash; {endLabel}
        </div>
      </div>

      <button
        onClick={onNext}
        className="p-1.5 rounded-md hover:bg-stone-100 text-stone-500 hover:text-stone-900 transition-colors"
        aria-label="Næste uge"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
