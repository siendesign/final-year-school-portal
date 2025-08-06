"use client";

import {
  ArrowUpCircleIcon,
  BarChartIcon,
  FolderIcon,
  GraduationCap,
  LayoutDashboardIcon,
  ListIcon,
  UsersIcon,
  CalendarCog
} from "lucide-react";
import * as React from "react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/app/dashboard",
      icon: LayoutDashboardIcon,
    },
    {
      title: "Students",
      url: "/app/students",
      icon: UsersIcon,
    },
    {
      title: "Tutor",
      url: "/app/tutors",
      icon: GraduationCap,
    },
    {
      title: "Departments & courses",
      url: "/app/departments-courses",
      icon: FolderIcon,
    },
    {
      title: "Course Scheduling",
      url: "/app/course-scheduling",
      icon: CalendarCog,
    },
  ],
  studentNav: [
    {
      title: "dashboard",
      url: "/app/student-dashboard",
      icon: LayoutDashboardIcon,
    },
  ],
  tutorNav: [
    {
      title: "dashboard",
      url: "/app/tutor-dashboard",
      icon: LayoutDashboardIcon,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const router = useRouter();
  const [user, setUser] = React.useState<any | null>(null);
  const [navItems, setNavItems] = React.useState(data.navMain);
  const [userData, setUserData] = React.useState<any | null>(null);

  async function fetchUserData(id:any) {
    try {
      const response = await fetch(`/api/users/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }
      return await response.json();
    } catch (error) {
      console.error("Error fetching user data:", error);
      return null;
    }

  }

  React.useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const isValid = await authClient.validateSession();
        if (isValid) {
          const userData = authClient.getUser();

          console.log("userData:", userData);

          const userId = userData.id;
          const userResponse = await fetchUserData(userId);
          setUserData(userResponse.data);
          console.log("userResponse:", userResponse);
          

          setUser(userData);

          if (userData.role === "STUDENT") {
            setNavItems(data.studentNav);
          } else if (userData.role === "ADMIN") {
            // If not an admin or student, redirect to login
            setNavItems(data.navMain);
          } else if (userData.role === "TUTOR") {
            // alert('tutor')
            setNavItems(data.tutorNav);
          }

          console.log("user verified data", userData);
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Auth check error:", err); 
      }
    };

    checkAuth();
  }, []);
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="">
                <ArrowUpCircleIcon className="h-5 w-5" />
                <span className="text-base font-semibold">Portal Inc.</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: `${userData?.firstName!} ${userData?.lastName!}`,
            email: user?.email,
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
