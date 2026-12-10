import { Link, Outlet, createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { LogOut, UserCircle } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AppSidebar, MENU } from "@/components/app-sidebar";
import { useStore } from "@/lib/store";
import { inisial } from "@/lib/format";

export const Route = createFileRoute("/_authenticated")({
  component: TataLetak,
});

function TataLetak() {
  const { data, siap, keluar } = useStore();
  const navigate = useNavigate();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const user = data.user;

  useEffect(() => {
    if (siap && !user) void navigate({ to: "/login" });
  }, [siap, user, navigate]);

  if (!siap || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Memuat…
      </div>
    );
  }

  const judul = MENU.find((m) => m.url === path)?.judul ?? "EDU SMART";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-card/90 px-3 backdrop-blur sm:px-5">
            <SidebarTrigger aria-label="Buka/tutup menu" />
            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{judul}</p>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Menu pengguna" className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full p-1 pr-3 text-left hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {inisial(user.nama)}
                </span>
                <span className="hidden text-sm font-medium sm:block">{user.nama}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate">{user.nama}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profil"><UserCircle /> Profil</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={keluar} className="text-destructive focus:text-destructive">
                  <LogOut /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
