import {
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  TrendingUpIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface NextClass {
  id: number;
  classId: number;
  classCode: string;
  className: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  duration: number | null;
  location: string | null;
  isRecurring: boolean;
  tutorName: string;
}

interface StudentOverviewCardsProps {
  totalCourses: number | null;
  overallAttendance: number;
  upcomingClasses: number;
  currentSemester: string;
  nextClass: NextClass | null;
}

export function StudentOverviewCards({
  totalCourses,
  overallAttendance,
  upcomingClasses,
  currentSemester,
  nextClass,
}: StudentOverviewCardsProps) {
  // Format time from 24-hour to 12-hour format
  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Enrolled Courses
          </CardTitle>
          <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCourses}</div>
          <p className="text-xs text-muted-foreground">{currentSemester}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Overall Attendance
          </CardTitle>
          <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {overallAttendance.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground">
            {overallAttendance >= 90
              ? "Excellent"
              : overallAttendance >= 75
              ? "Good"
              : "Needs Improvement"}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{upcomingClasses}</div>
          <p className="text-xs text-muted-foreground">Scheduled for today</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Next Class</CardTitle>
          <ClockIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {nextClass ? (
            <>
              <div className="text-2xl font-bold">{formatTime(nextClass.startTime)}</div>
              <p className="text-xs text-muted-foreground">{nextClass.className}</p>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold">--:--</div>
              <p className="text-xs text-muted-foreground">No more classes today</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
