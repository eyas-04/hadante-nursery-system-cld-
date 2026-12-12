import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockChildren, removeMockChild } from "@/mocks/children";
import { mockGroups } from "@/mocks/groups";
import type { Child, ChildFilters, ChildInput, ID } from "@/types";

function matchesFilters(child: Child, filters: ChildFilters) {
  const search = filters.search?.trim().toLowerCase();
  if (search) {
    const text = `${child.firstName} ${child.lastName} ${child.parent.name}`.toLowerCase();
    if (!text.includes(search)) return false;
  }
  if (filters.groupId && child.group?.id !== filters.groupId) return false;
  if (filters.status && child.status !== filters.status) return false;
  return true;
}

export const childrenService = {
  async list(filters: ChildFilters = {}): Promise<Child[]> {
    if (config.useMocks) {
      await delay();
      return mockChildren.filter((c) => matchesFilters(c, filters));
    }
    return api.get<Child[]>("/children", {
      search: filters.search || undefined,
      groupId: filters.groupId,
      status: filters.status,
    });
  },

  async getById(id: ID): Promise<Child> {
    if (config.useMocks) {
      await delay();
      const child = mockChildren.find((c) => c.id === id);
      if (!child) throw new Error("Child not found");
      return child;
    }
    return api.get<Child>(`/children/${id}`);
  },

  async create(input: ChildInput): Promise<Child> {
    if (config.useMocks) {
      await delay();
      const { groupId, parentId, ...rest } = input;
      return {
        ...rest,
        id: crypto.randomUUID(),
        group: mockGroups.find((g) => g.id === groupId) ?? null,
        parent: { id: parentId, name: "", phone: "" },
      };
    }
    return api.post<Child>("/children", input);
  },

  async update(id: ID, input: Partial<ChildInput>): Promise<Child> {
    if (config.useMocks) {
      await delay();
      const child = mockChildren.find((c) => c.id === id);
      if (!child) throw new Error("Child not found");
      const { firstName, lastName, dateOfBirth, photoUrl, status, groupId } = input;
      return {
        ...child,
        firstName: firstName ?? child.firstName,
        lastName: lastName ?? child.lastName,
        dateOfBirth: dateOfBirth ?? child.dateOfBirth,
        photoUrl: photoUrl === undefined ? child.photoUrl : photoUrl,
        status: status ?? child.status,
        group: groupId === undefined ? child.group : (mockGroups.find((g) => g.id === groupId) ?? null),
      };
    }
    return api.put<Child>(`/children/${id}`, input);
  },

  async remove(id: ID): Promise<void> {
    if (config.useMocks) {
      await delay();
      removeMockChild(id);
      return;
    }
    return api.delete(`/children/${id}`);
  },
};