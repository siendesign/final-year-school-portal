"use client";

import {
  BookOpenIcon,
  CalendarCheckIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface Student {
  currentGrade: number;
  finalGrade: string | null;
  attendanceRate: number;
  status: string;
}

interface Course {
  totalSessions: number;
  completedSessions: number;
}

interface CourseStatisticsCardsProps {
  students: Student[];
  course: Course;
}

export function CourseStatisticsCards({
  students,
  course,
}: CourseStatisticsCardsProps) {
  const totalStudents = students.length;
  const averageGrade =
    students.reduce((sum, student) => sum + student.currentGrade, 0) /
    totalStudents;
  const averageAttendance =
    students.reduce((sum, student) => sum + student.attendanceRate, 0) /
    totalStudents;
  const studentsWithFinalGrades = students.filter(
    (student) => student.finalGrade !== null
  ).length;
  const courseProgress =
    (course.completedSessions / course.totalSessions) * 100;

  const gradeDistribution = {
    excellent: students.filter((s) => s.currentGrade >= 90).length,
    good: students.filter((s) => s.currentGrade >= 80 && s.currentGrade < 90)
      .length,
    satisfactory: students.filter(
      (s) => s.currentGrade >= 70 && s.currentGrade < 80
    ).length,
    needsImprovement: students.filter((s) => s.currentGrade < 70).length,
  };

  const attendanceDistribution = {
    excellent: students.filter((s) => s.attendanceRate >= 95).length,
    good: students.filter(
      (s) => s.attendanceRate >= 85 && s.attendanceRate < 95
    ).length,
    satisfactory: students.filter(
      (s) => s.attendanceRate >= 75 && s.attendanceRate < 85
    ).length,
    poor: students.filter((s) => s.attendanceRate < 75).length,
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* <pre>{JSON.stringify(students[0], null, 2)}</pre> */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Students</CardTitle>
          <UsersIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStudents}</div>
          <div className="space-y-1 mt-2">
            <div className="flex justify-between text-xs">
              <span>Excellent: {gradeDistribution.excellent}</span>
              <span>Good: {gradeDistribution.good}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Satisfactory: {gradeDistribution.satisfactory}</span>
              <span>At Risk: {gradeDistribution.needsImprovement}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
          <BookOpenIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{averageGrade.toFixed(1)}%</div>
          <div className="space-y-2 mt-2">
            <Progress value={averageGrade} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Class Performance</span>
              <span>
                {averageGrade >= 90
                  ? "Excellent"
                  : averageGrade >= 80
                  ? "Good"
                  : averageGrade >= 70
                  ? "Satisfactory"
                  : "Needs Improvement"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Average Attendance
          </CardTitle>
          <CalendarCheckIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {averageAttendance.toFixed(1)}%
          </div>
          <div className="space-y-1 mt-2">
            <Progress value={averageAttendance} className="h-2" />
            <div className="flex justify-between text-xs">
              <span>Excellent: {attendanceDistribution.excellent}</span>
              <span>Poor: {attendanceDistribution.poor}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Course Progress</CardTitle>
          <TrendingUpIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{courseProgress.toFixed(1)}%</div>
          <div className="space-y-2 mt-2">
            <Progress value={courseProgress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                {course.completedSessions}/{course.totalSessions} sessions
              </span>
              <span>
                {studentsWithFinalGrades > 0 && (
                  <>
                    Graded: {studentsWithFinalGrades}/{totalStudents}
                  </>
                )}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
