// Groups (classes). Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockGroups, saveMockGroup } from "@/mocks/groups";
import { mockTeachers } from "@/mocks/teachers";
import type { Group, GroupInput, ID } from "@/types";

// Turns form data into a full Group (only used with mocks).
function mockGroupFromInput(id: ID, input: GroupInput): Group {
  const { teacherId, ...rest } = input;
  return { ...rest, id, teacher: mockTeachers.find((t) => t.id === teacherId) ?? null };
}

export const groupsService = {
  // GET /groups
  async list(): Promise<Group[]> {
    if (config.useMocks) {
      await delay();
      return mockGroups;
    }
    return api.get<Group[]>("/groups");
  },

  // POST /groups
  async create(input: GroupInput): Promise<Group> {
    if (config.useMocks) {
      await delay();
      const group = mockGroupFromInput(crypto.randomUUID(), input);
      saveMockGroup(group);
      return group;
    }
    return api.post<Group>("/groups", input);
  },

  // PUT /groups/:id
  async update(id: ID, input: GroupInput): Promise<Group> {
    if (config.useMocks) {
      await delay();
      const group = mockGroupFromInput(id, input);
      saveMockGroup(group);
      return group;
    }
    return api.put<Group>(`/groups/${id}`, input);
  },
};