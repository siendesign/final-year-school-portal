"use client";
import { CalendarIcon, ClockIcon, MapPinIcon, UsersIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface TodayClass {
  courseId: string;
  courseName: string;
  time: string;
  room: string;
  type: string;
  topic: string;
  studentsExpected: number;
}

interface TutorScheduleProps {
  schedule?: TodayClass[];
  tutorData?: any; // Real tutor data from the API
}

export function TutorSchedule({
  schedule = [],
  tutorData,
}: TutorScheduleProps) {
  // Get today's day of week (0 = Sunday, 1 = Monday, etc.)
  const today = new Date();
  const currentDay = today.getDay();

  // Convert current time to minutes for comparison
  const currentTimeInMinutes = today.getHours() * 60 + today.getMinutes();

  // Function to convert time string (HH:MM) to minutes
  const timeToMinutes = (timeString: string) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    return hours * 60 + minutes;
  };

  // Function to format time for display
  const formatTime = (startTime: string, endTime: string) => {
    const formatTimeString = (time: string) => {
      const [hours, minutes] = time.split(":").map(Number);
      const period = hours >= 12 ? "PM" : "AM";
      const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
      return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
    };

    return `${formatTimeString(startTime)} - ${formatTimeString(endTime)}`;
  };

  // Get today's schedule from real tutor data
  const getTodaysSchedule = () => {
    if (!tutorData?.schedules) return [];

    return tutorData.schedules
      .filter((scheduleItem: any) => scheduleItem.dayOfWeek === currentDay)
      .map((scheduleItem: any) => {
        // Find the corresponding class
        const classData = tutorData.classes?.find(
          (cls: any) => cls.id === scheduleItem.classId
        );

        if (!classData) return null;

        return {
          courseId: classData.classCode,
          courseName: classData.className,
          time: formatTime(
            scheduleItem.startTime.split("T")[1]?.substring(0, 5) ||
              scheduleItem.startTime,
            scheduleItem.endTime.split("T")[1]?.substring(0, 5) ||
              scheduleItem.endTime
          ),
          room: scheduleItem.location || classData.location || "TBA",
          type: "Lecture", // Default type, you can enhance this based on your data
          topic: classData.description || "Regular Class",
          studentsExpected: classData.enrolled || 0,
          startTimeMinutes: timeToMinutes(
            scheduleItem.startTime.split("T")[1]?.substring(0, 5) ||
              scheduleItem.startTime
          ),
        };
      })
      .filter(Boolean) // Remove null values
      .sort((a: any, b: any) => a.startTimeMinutes - b.startTimeMinutes); // Sort by time
  };

  // Use real data if available, otherwise fall back to mock schedule
  const todaysSchedule = tutorData ? getTodaysSchedule() : schedule;

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "lecture":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "tutorial":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "lab":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "exam":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  // Function to determine if a class is happening now or upcoming
  const getClassStatus = (classItem: any) => {
    if (!classItem.startTimeMinutes) return "upcoming";

    if (
      classItem.startTimeMinutes <= currentTimeInMinutes &&
      classItem.startTimeMinutes + 90 > currentTimeInMinutes
    ) {
      // Assuming 90min classes
      return "current";
    } else if (classItem.startTimeMinutes > currentTimeInMinutes) {
      return "upcoming";
    } else {
      return "completed";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today's Schedule</CardTitle>
        <CardDescription>
          Your classes and activities for{" "}
          {today.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {todaysSchedule.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No classes scheduled for today</p>
            <p className="text-sm mt-2">Enjoy your free day!</p>
          </div>
        ) : (
          todaysSchedule.map((classItem: any, index: number) => {
            const status = getClassStatus(classItem);

            return (
              <div
                key={index}
                className={`flex items-start space-x-4 p-4 border rounded-lg ${
                  status === "current"
                    ? "border-blue-300 bg-gray-50 "
                    : status === "upcoming"
                    ? "border-gray-300 bg-gray-50 "
                    : "border-gray-200 opacity-75"
                }`}
              >
                <div className="flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      status === "current"
                        ? "bg-green-100 dark:bg-green-900"
                        : status === "upcoming"
                        ? "bg-primary/10"
                        : "bg-gray-100 dark:bg-gray-800"
                    }`}
                  >
                    <ClockIcon
                      className={`h-6 w-6 ${
                        status === "current"
                          ? "text-green-600"
                          : status === "upcoming"
                          ? "text-primary"
                          : "text-gray-500"
                      }`}
                    />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-medium truncate">
                        {classItem.courseName}
                      </h4>
                      {status === "current" && (
                        <Badge
                          variant="outline"
                          className="text-green-600 border-green-600"
                        >
                          Now
                        </Badge>
                      )}
                    </div>
                    <Badge className={getTypeColor(classItem.type)}>
                      {classItem.type}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <ClockIcon className="h-3 w-3 mr-1" />
                      {classItem.time}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPinIcon className="h-3 w-3 mr-1" />
                      {classItem.room}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <UsersIcon className="h-3 w-3 mr-1" />
                      {classItem.studentsExpected} students expected
                    </div>
                  </div>
                  {/* <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
                    <span className="font-medium">Topic: </span>
                    {classItem.topic}
                  </div> */}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
