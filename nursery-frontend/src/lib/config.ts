export const config = {
  apiUrl: (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, ""),
  useMocks: process.env.NEXT_PUBLIC_USE_MOCKS !== "false",
} as const;