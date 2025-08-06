"use client";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathname = usePathname();

  // Define dynamic titles based on the route
  const getPageTitle = () => {
    if (pathname.startsWith("/app/dashboard")) {
      return "Dashboard";
    } else if (pathname.startsWith("/app/students")) {
      return "Students";
    } else if (pathname.startsWith("/app/tutors")) {
      return "Tutors";
    } else if (pathname.startsWith("/login")) {
      return "Login";
    } else if (pathname.startsWith("/app/student-dashboard")) {
      return "Dashboard";
    } else if (pathname.startsWith("/app/tutor-dashboard")) {
      return "Dashboard";
    }else if (pathname.startsWith("/app/student-registration")) {
      return "Registration";
    }
    return "Documents"; // Default title
  };
  return (
    <header className="group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-semibold">{getPageTitle()}</h1>
      </div>
    </header>
  );
}
