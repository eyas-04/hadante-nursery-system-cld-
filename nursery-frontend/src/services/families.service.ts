// Families (parents). Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockFamilies, saveMockFamily } from "@/mocks/families";
import type { Family, FamilyInput, ID, Parent, ParentInput } from "@/types";

// Same search the backend should do: names, phones or address.
function matchesSearch(family: Family, search: string) {
  const text = [
    family.address,
    family.father?.name,
    family.father?.phone,
    family.mother?.name,
    family.mother?.phone,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return text.includes(search.trim().toLowerCase());
}

// Turns form data into a full Family (only used with mocks).
// The password is NOT kept: real backends only store it hashed.
function mockParent(input: ParentInput | null, old: Parent | null): Parent | null {
  if (!input) return null;
  return {
    id: old?.id ?? crypto.randomUUID(),
    name: input.name,
    phone: input.phone,
    workplace: input.workplace,
    photoUrl: old?.photoUrl ?? null,
  };
}

function mockFamilyFromInput(id: ID, input: FamilyInput, old?: Family): Family {
  return {
    id,
    address: input.address,
    father: mockParent(input.father, old?.father ?? null),
    mother: mockParent(input.mother, old?.mother ?? null),
  };
}

export const familiesService = {
  // GET /families?search=...
  async list(search = ""): Promise<Family[]> {
    if (config.useMocks) {
      await delay();
      return mockFamilies.filter((f) => matchesSearch(f, search));
    }
    return api.get<Family[]>("/families", { search: search.trim() || undefined });
  },

  // POST /families
  async create(input: FamilyInput): Promise<Family> {
    if (config.useMocks) {
      await delay();
      const family = mockFamilyFromInput(crypto.randomUUID(), input);
      saveMockFamily(family);
      return family;
    }
    return api.post<Family>("/families", input);
  },

  // PUT /families/:id
  async update(id: ID, input: FamilyInput): Promise<Family> {
    if (config.useMocks) {
      await delay();
      const old = mockFamilies.find((f) => f.id === id);
      const family = mockFamilyFromInput(id, input, old);
      saveMockFamily(family);
      return family;
    }
    return api.put<Family>(`/families/${id}`, input);
  },
};