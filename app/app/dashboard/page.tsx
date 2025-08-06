"use client"
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { DataTable } from "@/components/data-table";
import { SectionCards } from "@/components/section-cards";

import data from "./data.json";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";

export default function Page() {
    const router = useRouter();
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check if user is already logged in
        const checkAuth = async () => {
          try {
            const isValid = await authClient.validateSession();
            if (isValid) {
              const userData = authClient.getUser();
              setUser(userData);
              if (userData.role !== "ADMIN") {
                // router.push("/app/student-dashboard");
                await authClient.logout();
                router.push("/login");
              } 
    
              console.log("user verified data", userData);
            }else{
              router.push("/login");
            }
          } catch (err) {
            console.error("Auth check error:", err);
          }
        };
    
        checkAuth();
      }, []);
  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <SectionCards />
          <div className="px-4 lg:px-6">
            <ChartAreaInteractive />
          </div>
          {/* <DataTable data={data} /> */}
        </div>
      </div>
    </div>
  );
}
