"use client";
import { PendingTasks } from "@/components/pending-tasks";
import { RecentStudentActivity } from "@/components/recent-student-activity";
import { StudentPerformanceChart } from "@/components/student-performance-chart";
import { TutorCourseCards } from "@/components/tutor-course-cards";
import { TutorOverviewCards } from "@/components/tutor-overview-cards";
import { TutorSchedule } from "@/components/tutor-schedule";

import dashboardData from "./data.json";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function TutorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const {
    tutor,
    courses,
    todaySchedule,
    pendingTasks,
    studentPerformance,
    recentStudentActivity,
  } = dashboardData;
  const [userData, setUserData] = useState<any | null>(null);
  const [tutorData, setTutorData] = useState<any | null>(null);
  
  async function fetchUserData(id: any) {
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

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const isValid = await authClient.validateSession();
        if (isValid) {
          const userData = authClient.getUser();
          setUser(userData);
          if (userData.role === "TUTOR") {
            const userId = userData.id;
            const userResponse = await fetchUserData(userId);
            if (userResponse && userResponse.success) {
              setUserData(userResponse.data);
              console.log("email verified:", userResponse.data.emailVerified);
              if (!userResponse.data.emailVerified) {
                alert(
                  "Please verify your email to access the tutor dashboard."
                );
                router.push("/app/tutor-onboarding");
                return;
              }
            }
            // Load tutor data after auth check
            await handleFetchTutorDataById();
          } else {
            await authClient.logout();
            router.push("/login");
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

  async function handleFetchTutorDataById() {
    const userData = authClient.getUser();
    const userId = userData?.id;

    console.log("tutor user data:", userData);

    try {
      const response = await fetch(
        `/api/tutors/onboarding?userId=${Number(userId)}`
      );
      const result = await response.json();
      setTutorData(result.tutor);

      console.log("Tutor data with schedules:", result.tutor);
    } catch (error) {
      console.log("Error fetching tutor data:", error);
    }
  }

  // Calculate totals
  const totalStudents = courses.reduce(
    (sum, course) => sum + course.enrolledStudents,
    0
  );
  const averageAttendance =
    courses.reduce((sum, course) => sum + course.averageAttendance, 0) /
    courses.length;

  function getTotalStudents(tutor: any) {
    if (!Array.isArray(tutor?.classes)) return 0;
  
    return tutor.classes.reduce((total:any, cls:any) => total + (cls.enrolled || 0), 0);
  }

  // Get today's class count from real data
  function getTodayClassCount(tutor: any) {
    if (!tutor?.schedules) return 0;
    
    const today = new Date().getDay();
    return tutor.schedules.filter((schedule: any) => 
      schedule.dayOfWeek === today
    ).length;
  }

  return (
    <div className="container mx-auto py-6 space-y-6 px-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {tutorData?.firstName} {tutorData?.lastName}!
        </h1>
        <p className="text-muted-foreground">
          Here's your teaching overview for the {tutorData?.department} department
        </p>
      </div>

      {/* Overview Cards */}
      <TutorOverviewCards
        totalCourses={tutorData?.classes?.length || 0}
        totalStudents={getTotalStudents(tutorData)}
        averageAttendance={averageAttendance}
        todayClasses={getTodayClassCount(tutorData)}
      />

      <TutorCourseCards courses={tutorData?.classes} />  
      
      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Schedule and Performance */}
        <div className="lg:col-span-full space-y-6 grid grid-cols-1 gap-5 ">
          {/* Pass both mock schedule (fallback) and real tutorData */}
          <TutorSchedule 
            schedule={todaySchedule} 
            tutorData={tutorData}
          />
          {/* <StudentPerformanceChart data={studentPerformance} /> */}
        </div>
      </div>
    </div>
  );
}