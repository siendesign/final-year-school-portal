"use client";
import { AttendanceChart } from "@/components/attendance-chart";
import { CourseAttendanceCards } from "@/components/course-attendance-cards";
import { StudentOverviewCards } from "@/components/student-overview-cards";
import { UpcomingClasses } from "@/components/upcoming-classes";
import { WeeklyTimetable } from "@/components/weekly-timetable";

import dashboardData from "./data.json";
import { use, useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { ResultsPDFDownloadButton } from "./downloadResult";

export interface StudentDetails {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string; // ISO date string
  enrollmentDate: string; // ISO date string
  status: string;
  year: number | null;
  semester: number;
  major: string | null;
  minor: string | null;
  gpa: number | null;
  address: string;
  nationality: string;
  isInternational: boolean;
  emergencyContact: string;
  emergencyPhone: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string | null;

  userAccount: {
    id: number;
    email: string;
    role: string;
    isActive: boolean;
    emailVerified: boolean;
    lastLogin: string | null;
  };

  enrolledClasses: {
    id: number;
    classCode: string;
    className: string;
    credits: number;
    semester: string;
    year: number;
    status: string;
    midtermGrade: string | null;
    finalGrade: string | null;
    attendancePercentage: number | null;
    tutor: {
      id: number;
      firstName: string;
      lastName: string;
    };
    subject: {
      id: number;
      name: string;
      department: string | null;
    };
  }[];

  schedule: {
    id: number;
    classId: number;
    classCode: string;
    className: string;
    dayOfWeek: string;
    startTime: string; // "HH:mm"
    endTime: string; // "HH:mm"
    duration: number | null;
    location: string | null;
    isRecurring: boolean;
    tutorName: string;
  }[];

  weeklySchedule: {
    MONDAY: WeeklyScheduleItem[];
    TUESDAY: WeeklyScheduleItem[];
    WEDNESDAY: WeeklyScheduleItem[];
    THURSDAY: WeeklyScheduleItem[];
    FRIDAY: WeeklyScheduleItem[];
    SATURDAY: WeeklyScheduleItem[];
    SUNDAY: WeeklyScheduleItem[];
  };

  assignedTutors: any[]; // Replace with proper type if known

  academicStats: {
    totalClassesEnrolled: number;
    completedClasses: number;
    activeClasses: number;
    droppedClasses: number;
    totalTutors: number;
    activeTutoringSessions: number;
    overallAttendanceRate: number | null;
    totalWeeklyHours: number;
  };

  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

export interface WeeklyScheduleItem {
  id: number;
  classCode: string;
  className: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  location: string | null;
  tutorName: string;
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const { student, courses, weeklyAttendance, upcomingClasses } = dashboardData;
  const [userData, setUserData] = useState<any | null>(null);
  const [userDetails, setUserDetails] = useState<StudentDetails | null>(null);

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

  async function fetchUserDetails(id: any) {
    try {
      const response = await fetch(`/api/students/v2/by-user/${id}`);
      console.log("fetchUserData response:", response);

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
          if (userData.role === "STUDENT") {
            const userId = userData.id;
            const userResponse = await fetchUserData(userId);
            const userDetails = await fetchUserDetails(userId);

            console.log("user details::", userDetails);

            if (userResponse && userResponse.success) {
              setUserData(userResponse.data);
              setUserDetails(userDetails.data);
              console.log("email verified:", userResponse.data.emailVerified);
              if (!userResponse.data.emailVerified) {
                alert(
                  "Please verify your email to access the student dashboard."
                );
                router.push("/app/student-registration");
                return;
              }
            }
            console.log("userResponse student user:", userResponse.data);

            router.push("/app/student-dashboard");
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

  useEffect(() => {}, []);

  // Calculate overall attendance
  const totalClasses = courses.reduce(
    (sum, course) => sum + course.totalClasses,
    0
  );
  const totalAttended = courses.reduce(
    (sum, course) => sum + course.attendedClasses,
    0
  );
  const overallAttendance = (totalAttended / totalClasses) * 100;

  // Calculate today's classes and next class
  const getTodaysClassesAndNext = () => {
    if (!userDetails?.schedule) return { todaysClasses: 0, nextClass: null };

    const today = new Date();
    const currentDay = today
      .toLocaleDateString("en-US", { weekday: "long" })
      .toUpperCase();
    const currentTime = today.getHours() * 60 + today.getMinutes(); // Current time in minutes

    // Get today's classes
    const todaysSchedule = userDetails.schedule.filter(
      (item) => item.dayOfWeek.toUpperCase() === currentDay
    );

    // Convert time string to minutes for comparison
    const timeToMinutes = (timeStr: string) => {
      const [hours, minutes] = timeStr.split(":").map(Number);
      return hours * 60 + minutes;
    };

    // Find upcoming classes (classes that haven't started yet today)
    const upcomingClasses = todaysSchedule.filter((item) => {
      const classStartTime = timeToMinutes(item.startTime);
      return classStartTime > currentTime;
    });

    // Sort upcoming classes by start time to find the next class
    const sortedUpcoming = upcomingClasses.sort((a, b) => {
      return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    });

    const nextClass = sortedUpcoming.length > 0 ? sortedUpcoming[0] : null;

    return {
      todaysClasses: todaysSchedule.length,
      nextClass: nextClass,
    };
  };

  const { todaysClasses, nextClass } = getTodaysClassesAndNext();

  // Transform userDetails schedule data to match WeeklyTimetable component format
  const transformScheduleData = () => {
    if (!userDetails?.schedule) return [];

    // Create a map to group classes by their unique properties
    const classMap = new Map();

    userDetails.schedule.forEach((scheduleItem) => {
      const classKey = `${scheduleItem.classCode}-${scheduleItem.className}`;

      if (!classMap.has(classKey)) {
        classMap.set(classKey, {
          id: scheduleItem.classCode,
          name: scheduleItem.className,
          instructor: scheduleItem.tutorName,
          color: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`, // Generate random color
          schedule: [],
        });
      }

      const classData = classMap.get(classKey);
      classData.schedule.push({
        day:
          scheduleItem.dayOfWeek.charAt(0).toUpperCase() +
          scheduleItem.dayOfWeek.slice(1).toLowerCase(),
        time: `${scheduleItem.startTime}-${scheduleItem.endTime}`,
        room: scheduleItem.location || "TBA",
      });
    });

    return Array.from(classMap.values());
  };

  const transformedCourses = transformScheduleData();

  if (!userDetails) return;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      {/* <pre className="text-xs">{JSON.stringify(userDetails, null, 2)}</pre> */}
      <div className="flex justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {userDetails.firstName} {userDetails.lastName}!
          </h1>
          <p className="text-muted-foreground">
            Here's your academic overview for {userDetails.semester}
          </p>
        </div>

        <ResultsPDFDownloadButton studentDetails={userDetails} /> 
      </div>

      {/* Overview Cards */}
      <StudentOverviewCards
        totalCourses={userDetails.academicStats.totalClassesEnrolled}
        overallAttendance={Number(
          userDetails.academicStats.overallAttendanceRate
        )}
        upcomingClasses={todaysClasses}
        currentSemester={`Year ${userDetails.year}, Semester ${userDetails.semester}`}
        nextClass={nextClass}
      />

      {/* Main Content Grid */}
      {/* Course Attendance Cards */}
      <CourseAttendanceCards
        enrolledClasses={userDetails.enrolledClasses}
        weeklySchedule={userDetails.weeklySchedule}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Timetable and Attendance Chart */}
        <div className="lg:col-span-2 space-y-6">
          <WeeklyTimetable courses={transformedCourses} />
          {/* <AttendanceChart data={weeklyAttendance} /> */}
        </div>

        {/* Right Column - Today's Classes */}
        <div className="space-y-6">
          <UpcomingClasses classes={userDetails.schedule || []} />
        </div>
      </div>
    </div>
  );
}
