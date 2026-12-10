import { createFileRoute, redirect } from "@tanstack/react-router";

// Halaman utama adalah dashboard; yang belum masuk diarahkan ke /login oleh layout.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
