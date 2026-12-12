// Fake logged-in user used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { User } from "@/types";

// `let` so the fake profile update can change it while the page is open.
export let mockCurrentUser: User = {
  id: "u1",
  name: "أحمد المدير",
  phone: "0791234567",
  email: "admin@nursery.com",
  role: "admin",
  avatarUrl: null,
};

export function setMockCurrentUser(user: User) {
  mockCurrentUser = user;
}