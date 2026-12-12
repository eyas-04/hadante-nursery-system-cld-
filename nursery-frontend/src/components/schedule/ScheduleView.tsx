"use client";

import { useAsync } from "@/hooks/useAsync";
import { scheduleService } from "@/services/schedule.service";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { ScheduleEditor } from "./ScheduleEditor";
import { ScheduleHeader } from "./ScheduleHeader";

export function ScheduleView() {
  // Load both lists at the same time
  const { data, error, reload } = useAsync(() =>
    Promise.all([scheduleService.getDaily(), scheduleService.getWeekly()]),
  );

  if (error || !data) {
    return (
      <div className="space-y-6">
        <ScheduleHeader disabled />
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <LoadingBox error={error} onRetry={reload} />
        </div>
      </div>
    );
  }

  return <ScheduleEditor initialDaily={data[0]} initialWeekly={data[1]} />;
}