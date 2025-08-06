"use client";

import { TrendingUpIcon, UsersIcon, CalendarIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";

interface Course {
  id: string;
  name: string;
  code: string;
  credits: number;
  color: string;
  semester: string;
  enrolledStudents: number;
  averageAttendance: number;
  averageGrade: number;
  schedule: Array<{
    day: string;
    time: string;
    room: string;
  }>;
  recentActivity: Array<{
    type: string;
    title: string;
    dueDate?: string;
    date?: string;
    submitted?: number;
    total?: number;
    averageScore?: number;
  }>;
}

interface TutorCourses {
  id: number;
  classCode: string;
  className: string;
  description: string;
  credits: number;
  capacity: number;
  enrolled: number;
  semester: string;
  year: number;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
  schedule: string;
  location: string;
  prerequisites: string | null;
  status: "SCHEDULED" | "ACTIVE" | "COMPLETED" | "CANCELLED"; // refine if you know all statuses
  createdAt: string;
  updatedAt: string;
  tutorId: number;
  subjectId: number;
  departmentId: number;
  attendanceRecords: any[]; // refine type if available
  schedules: any[]; // refine type if available
  students: any[];
}

interface TutorCourseCardsProps {
  courses: TutorCourses[];
}

export function TutorCourseCards({ courses }: TutorCourseCardsProps) {
  function getEnrollmentPercentage(enrolled: number, capacity: number): number {
    if (capacity === 0) return 0; // prevent division by zero
    return (enrolled / capacity) * 100;
  }

  function getAverageGradeForClass(cls: any): number {
    if (!cls.students || cls.students.length === 0) return 0;

    let total = 0;
    let count = 0;

    cls.students.forEach(
      (student: { midtermGrade: number | null; finalGrade: number | null }) => {
        const grades: number[] = [];

        if (student.midtermGrade !== null) grades.push(student.midtermGrade);
        if (student.finalGrade !== null) grades.push(student.finalGrade);

        if (grades.length > 0) {
          const studentAvg = grades.reduce((a, b) => a + b, 0) / grades.length;
          total += studentAvg;
          count++;
        }
      }
    );

    return count > 0 ? total / count : 0;
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">My Courses</h3>
        <Badge variant="outline">{courses?.length} Active Courses</Badge>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses &&
          courses.map((course) => {
            return (
              <Card key={course.id} className="relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 w-1 h-full"
                  style={{ backgroundColor: "#3b82f6" }}
                />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-base">
                        {course.classCode}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {course.classCode}
                        </Badge>
                      </CardDescription>
                    </div>
                    <Badge variant={"secondary"} className="text-xs">
                      {course.credits} Credits
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <UsersIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {course.enrolled}/{course.capacity}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Students
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">
                          {/* {getAverageGradeForClass(course)} */}
                          {/* {course.averageGrade.toFixed(1)}% */}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Avg Grade
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Class Attendance</span>
                      <span className="font-medium">
                        {/* {course.averageAttendance.toFixed(1)}% */}
                      </span>
                    </div>
                    <Progress
                      value={getEnrollmentPercentage(
                        course.enrolled,
                        course.capacity
                      )}
                      className="h-2"
                    />
                  </div>

                  {/* <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground">
                    Schedule
                  </div>
                  {course.schedule.slice(0, 2).map((schedule, index) => (
                    <div key={index} className="text-xs text-muted-foreground">
                      {schedule.day} {schedule.time} - {schedule.room}
                    </div>
                  ))}
                  {course.schedule.length > 2 && (
                    <div className="text-xs text-muted-foreground">
                      +{course.schedule.length - 2} more
                    </div>
                  )}
                </div> */}

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-transparent"
                    asChild
                  >
                    <Link href={`/app/tutor-dashboard/course/${course.id}`}>
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      View Course Details
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
