"use client";

import { useState } from "react";
import type { ID } from "@/types";
import { ChildPicker } from "./ChildPicker";
import { DailyReportForm } from "./DailyReportForm";

export function DailyReportsView() {
  const [selectedIds, setSelectedIds] = useState<ID[]>([]);

  return (
    // Children list first = right side in Arabic, left side in English
    <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
      <ChildPicker selectedIds={selectedIds} onChange={setSelectedIds} />
      <DailyReportForm childIds={selectedIds} onSent={() => setSelectedIds([])} />
    </div>
  );
}