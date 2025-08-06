import { CalendarIcon, ClockIcon, MapPinIcon, UserIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Updated interface to match the API response structure
interface UpcomingClass {
  id: number;
  classCode: string | null;
  className: string | null;
  startTime: string;
  endTime: string;
  location: string | null;
  tutorName: string | null;
  dayOfWeek: string;
  isRecurring: boolean;
}

interface UpcomingClassesProps {
  classes: UpcomingClass[];
}

// Helper function to get today's day name
function getTodayDayName(): string {
  const days = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];
  return days[new Date().getDay()];
}

// Helper function to format time range
function formatTimeRange(startTime: string, endTime: string): string {
  return `${startTime} - ${endTime}`;
}

// Helper function to get upcoming classes for today
function getTodaysClasses(allClasses: UpcomingClass[]): UpcomingClass[] {
  const today = getTodayDayName();
  return allClasses.filter((classItem) => classItem.dayOfWeek === today);
}

// Helper function to sort classes by start time
function sortClassesByTime(classes: UpcomingClass[]): UpcomingClass[] {
  return classes.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function UpcomingClasses({ classes }: UpcomingClassesProps) {
  // Filter and sort today's classes
  const todaysClasses = sortClassesByTime(getTodaysClasses(classes));
  return (
    <Card>
    <CardHeader>
      <CardTitle>Today's Classes</CardTitle>
      <CardDescription>Your scheduled classes for today</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      {todaysClasses.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No classes scheduled for today</p>
        </div>
      ) : (
        todaysClasses.map((classItem) => (
          <div key={classItem.id} className="flex items-start space-x-4 p-4 border rounded-lg">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <ClockIcon className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium truncate">
                  {classItem.className || 'Unnamed Class'}
                </h4>
                {classItem.classCode && (
                  <Badge variant="outline" className="ml-2">
                    {classItem.classCode}
                  </Badge>
                )}
              </div>
              <div className="mt-1 space-y-1">
                <div className="flex items-center text-sm text-muted-foreground">
                  <ClockIcon className="h-3 w-3 mr-1" />
                  {formatTimeRange(classItem.startTime, classItem.endTime)}
                </div>
                {classItem.location && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPinIcon className="h-3 w-3 mr-1" />
                    {classItem.location}
                  </div>
                )}
                {classItem.tutorName && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <UserIcon className="h-3 w-3 mr-1" />
                    {classItem.tutorName}
                  </div>
                )}
                {classItem.isRecurring && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarIcon className="h-3 w-3 mr-1" />
                    Recurring
                  </div>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </CardContent>
  </Card>
  );
}
