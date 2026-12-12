// Staff members. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockStaff } from "@/mocks/settings";
import type { Staff } from "@/types";

export const staffService = {
  // GET /staff  (the list is small, so the page searches it in the browser)
  async list(): Promise<Staff[]> {
    if (config.useMocks) {
      await delay();
      return mockStaff;
    }
    return api.get<Staff[]>("/staff");
  },
};