"use client";

import * as React from "react";
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  GraduationCapIcon,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { AttendanceMarkingDialog } from "@/components/attendance-marking-dialog";
import { CourseStatisticsCards } from "@/components/course-statistics-cards";
import { GradeAssignmentDialog } from "@/components/grade-assignment-dialog";
import { StudentsManagementTable } from "@/components/students-management-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import courseData from "./data.json";

// types/course.ts
export interface CourseResponse {
  success: boolean;
  data: {
    id: number;
    classCode: string;
    className: string;
    description: string | null;
    credits: number;
    capacity: number;
    enrolled: number;
    semester: string;
    year: number;
    startDate: string;
    endDate: string | null;
    schedule: string;
    location: string | null;
    prerequisites: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    tutorId: number | null;
    subjectId: number;
    departmentId: number | null;
    tutor: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      tutorId: string;
    } | null;
    subject: {
      id: number;
      name: string;
      description: string | null;
    };
    department: {
      id: number;
      name: string;
      code: string;
    } | null;
    students: Array<{
      midtermGrade: string;
      finalGrade: string;
      studentId: number;
      classId: number;
      student: {
        id: number;
        studentId: string;
        firstName: string;
        lastName: string;
        email: string;
        attendanceRecords: any[];
      };
    }>;
    _count: {
      students: number;
    };
  };
}

export interface AttendanceStudent {
  studentId: string;
  name: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | string; // You can extend if needed
  type: string; // e.g., "CLASS"
}

export interface AttendanceClass {
  classCode: string;
  className: string;
}

export interface AttendanceRecord {
  date: string; // "YYYY-MM-DD"
  fullDate: string; // ISO datetime string
  class: AttendanceClass;
  attendanceCount: number;
  students: AttendanceStudent[];
}

export type AttendanceRecordList = AttendanceRecord[];

export interface ApiError {
  error: string;
  message?: string;
}

export default function ManageStudentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);
  const router = useRouter();

  const { course, students, attendanceSessions, gradeScale } = courseData;

  const [attendanceDialogOpen, setAttendanceDialogOpen] = React.useState(false);
  const [gradeDialogOpen, setGradeDialogOpen] = React.useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = React.useState<string[]>(
    []
  );
  const [gradeDialogMode, setGradeDialogMode] = React.useState<
    "single" | "bulk"
  >("single");

  const [coursedata, setCoursedata] = React.useState<
    CourseResponse["data"] | null
  >(null);
  const [studentsData, setStudentsData] = React.useState<
    CourseResponse["data"]["students"]
  >([]);

  const [attendanceSessionsDatas, setAttendanceSessionsDatas] =
    React.useState<AttendanceRecordList | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleMarkAttendance = (studentIds: string[]) => {
    setSelectedStudentIds(studentIds);
    setAttendanceDialogOpen(true);
  };

  const handleAssignGrade = (studentId: string) => {
    setSelectedStudentIds([studentId]);
    setGradeDialogMode("single");
    handleFetchCourseData(Number(id));
    setGradeDialogOpen(true);
  };

  const handleBulkGradeAssignment = (studentIds: string[]) => {
    setSelectedStudentIds(studentIds);
    setGradeDialogMode("bulk");
    handleFetchCourseData(Number(id));
    setGradeDialogOpen(true);
  };

  async function handleFetchCourseData(id: number) {
    try {
      const response = await fetch(`/api/course/${id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData: ApiError = await response.json();
        throw new Error(
          errorData.error || `HTTP error! status: ${response.status}`
        );
      }

      const data: CourseResponse = await response.json();

      console.log(data);
      setCoursedata(data.data);
      setStudentsData(data.data.students);

      return data;
    } catch (error) {
      console.error("Error fetching course:", error);
      throw error;
    }
  }

  // Get attendance by class ID
  async function getAttendanceByClass(classId: number) {
    try {
      const response = await fetch(`/api/attendance?classId=${classId}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to fetch attendance");
      }

      console.log("attendance sessions", data);
      setAttendanceSessionsDatas(data.data)
      return data.data; // Returns array of dates with attendance
    } catch (error) {
      console.error("Error fetching attendance by class:", error);
      throw error;
    }
  }

  React.useEffect(() => {
    handleFetchCourseData(Number(id));
    const attendanceSessions = getAttendanceByClass(Number(id));
  }, []);
  if (!coursedata) return;
  return (
    <div className="container mx-auto py-6 space-y-6 p-5">
      {/* Header */}
      {/* <pre className="text-[10px]">
        {coursedata ? JSON.stringify(coursedata, null, 2) : null}
      </pre> */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          {/* <h1 className="text-3xl font-bold tracking-tight">Manage Students</h1> */}
          <p className="text-muted-foreground text-xl">
            {coursedata?.className} ({coursedata.classCode}) •{" "}
            {coursedata.semester}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() =>
              handleMarkAttendance(studentsData.map((s) => String(s.studentId)))
            }
          >
            <CalendarCheckIcon className="mr-2 h-4 w-4" />
            Mark Attendance for All
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <CourseStatisticsCards students={students} course={course} />

      {/* Course Progress Overview */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Course Overview</CardTitle>
          <CardDescription>
            Track your course progress and student performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="text-sm font-medium">Sessions Completed</div>
              <div className="text-2xl font-bold">
                {course.completedSessions}/{course.totalSessions}
              </div>
              <div className="text-xs text-muted-foreground">
                {(
                  (course.completedSessions / course.totalSessions) *
                  100
                ).toFixed(1)}
                % complete
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Students Graded</div>
              <div className="text-2xl font-bold">
                {students.filter((s) => s.finalGrade !== null).length}/
                {students.length}
              </div>
              <div className="text-xs text-muted-foreground">
                {students.filter((s) => s.finalGrade !== null).length > 0
                  ? `${(
                      (students.filter((s) => s.finalGrade !== null).length /
                        students.length) *
                      100
                    ).toFixed(1)}% graded`
                  : "No final grades assigned"}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">At-Risk Students</div>
              <div className="text-2xl font-bold">
                {
                  students.filter(
                    (s) =>
                      s.status === "At Risk" || s.status === "Needs Attention"
                  ).length
                }
              </div>
              <div className="text-xs text-muted-foreground">
                Require attention and support
              </div>
            </div>
          </div>
        </CardContent>
      </Card> */}

      {/* Students Management Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Management</CardTitle>
          <CardDescription>
            View, manage attendance, and assign grades for all students in your
            course
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudentsManagementTable
            students={studentsData}
            onMarkAttendance={handleMarkAttendance}
            onAssignGrade={handleAssignGrade}
            onBulkGradeAssignment={handleBulkGradeAssignment}
          />
        </CardContent>
      </Card>

      {/* Attendance Marking Dialog */}
      <AttendanceMarkingDialog 
        open={attendanceDialogOpen}
        onOpenChange={setAttendanceDialogOpen}
        students={studentsData}
        sessions={attendanceSessionsDatas}
        selectedStudentIds={selectedStudentIds}
        tutor = {coursedata.tutorId}
      />

      {/* Grade Assignment Dialog */}
      <GradeAssignmentDialog
        open={gradeDialogOpen}
        onOpenChange={setGradeDialogOpen}
        students={studentsData}
        gradeScale={gradeScale}
        selectedStudentIds={selectedStudentIds}
        mode={gradeDialogMode}
      />
    </div>
  );
}
