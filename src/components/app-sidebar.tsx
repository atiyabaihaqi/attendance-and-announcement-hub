import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarDays, ClipboardCheck, FileText, GraduationCap, LayoutDashboard, Megaphone, UserCircle, Users, Briefcase } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

export const MENU = [
  { judul: "Dashboard", url: "/dashboard", ikon: LayoutDashboard },
  { judul: "Data Siswa", url: "/siswa", ikon: Users },
  { judul: "Data Guru", url: "/guru", ikon: Briefcase },
  { judul: "Absensi", url: "/absensi", ikon: ClipboardCheck },
  { judul: "Jadwal Pelajaran", url: "/jadwal", ikon: CalendarDays },
  { judul: "Pengumuman", url: "/pengumuman", ikon: Megaphone },
  { judul: "Laporan", url: "/laporan", ikon: FileText },
  { judul: "Profil", url: "/profil", ikon: UserCircle },
] as const;

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const path = useRouterState({ select: (r) => r.location.pathname });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-3 px-1 py-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground group-data-[collapsible=icon]:size-8">
            <GraduationCap className="size-5" />
          </div>
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-base font-extrabold tracking-tight text-sidebar-accent-foreground">EDU SMART</p>
            <p className="truncate text-[11px] text-sidebar-foreground/70">Manajemen Sekolah</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/60">Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MENU.map((m) => (
                <SidebarMenuItem key={m.url}>
                  <SidebarMenuButton asChild isActive={path === m.url} tooltip={m.judul} className="h-10">
                    <Link to={m.url} onClick={() => setOpenMobile(false)}>
                      <m.ikon />
                      <span>{m.judul}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
