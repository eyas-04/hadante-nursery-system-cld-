// Teachers. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockTeachers } from "@/mocks/teachers";
import type { TeacherSummary } from "@/types";

export const teachersService = {
  async list(): Promise<TeacherSummary[]> {
    if (config.useMocks) {
      await delay();
      return mockTeachers;
    }
    return api.get<TeacherSummary[]>("/teachers");
  },
};