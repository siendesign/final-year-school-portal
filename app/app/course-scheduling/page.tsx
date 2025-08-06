"use client";

import * as React from "react";
import { Calendar, AlertTriangle, Users, Building2, Table } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { ScheduleGrid } from "@/components/schedule-grid"
import {
  ConflictDetector,
  useConflictDetector,
} from "@/components/conflict-detector";
import { UnscheduledCourses } from "@/components/unscheduled-courses";
import { ScheduleFilters } from "@/components/schedule-filters";
import { ScheduleCourseDialog } from "@/components/schedule-course-dialog";
import dynamic from "next/dynamic";

const ScheduleGrid = dynamic(
  () => import("@/components/schedule-grid").then((mod) => mod.ScheduleGrid),
  { ssr: false }
);

// Import data
import data from "./data.json";
import { ScheduleTable } from "@/components/schedule-table";

interface ScheduleSlot {
  day: string;
  startTime: string;
  endTime: string;
  duration: number;
}

interface ScheduledCourse {
  id: number;
  courseId: number;
  courseCode: string;
  courseName: string;
  instructor: string;
  room: string;
  department: string;
  credits: number;
  capacity: number;
  enrolled: number;
  color: string;
  schedule: ScheduleSlot[];
}

interface UnscheduledCourse {
  id: number;
  code: string;
  name: string;
  department: string;
  instructor: string;
  credits: number;
  capacity: number;
  duration: number;
  preferredDays: string[];
  preferredTimes: string[];
}

export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface StudentInClass {
  classId: number;
  studentId: number;
  enrolledAt: string; // ISO datetime
  midtermGrade: number | null;
  finalGrade: number | null;
  attendancePercentage: number | null;
  status: string;
  student: Student;
}

export interface Tutor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
}

export interface ClassCount {
  students: number;
}

export interface ClassWithDetails {
  id: number;
  classCode: string;
  className: string;
  description?: string;
  credits: number;
  capacity: number;
  enrolled?: number;
  semester?: string;
  year?: number;
  startDate?: string; // ISO datetime
  endDate?: string; // ISO datetime
  schedule: ScheduleSlot[];
  location?: string;
  prerequisites?: string | null;
  status?: string;
  createdAt?: string; // ISO datetime
  updatedAt?: string; // ISO datetime
  tutorId?: number;
  subjectId?: number;
  departmentId?: number;
  tutor?: Tutor;
  department?: Department;
  students?: StudentInClass[];
  schedules?: any[]; // replace with a proper Schedule type if available
  _count?: ClassCount;
}

interface CreateScheduleRequest {
  tutorId: string;
  classId?: string;
  schedules: ScheduleSlot[];
  location?: string;
}

interface ScheduleResponse {
  id: string;
  tutorId: string;
  classId: string | null;
  day: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  location: string | null;
  isRecurring: boolean;
  tutor: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  class: {
    id: string;
    classCode: string;
    className: string;
  } | null;
  createdAt: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: ScheduleResponse[];
  count?: number;
  error?: string;
}

async function createSchedules(requestData: any): Promise<ApiResponse> {
  try {
    const response = await fetch('/api/schedule', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    });

    const data: ApiResponse = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('Error creating schedules:', error);
    throw error;
  }
}

export default function CourseSchedulingPage() {
  const [scheduledCourses, setScheduledCourses] = React.useState<any[]>([]);
  const [unscheduledCourses, setUnscheduledCourses] = React.useState<any[]>([]);
  const [selectedDepartment, setSelectedDepartment] = React.useState<string>();
  const [selectedInstructor, setSelectedInstructor] = React.useState<string>();
  const [selectedRoom, setSelectedRoom] = React.useState<string>();
  const [scheduleDialogOpen, setScheduleDialogOpen] = React.useState(false);
  const [courseToSchedule, setCourseToSchedule] =
    React.useState<ClassWithDetails>();

  const [classes, setClasses] = React.useState([]);

  // Statistics
  const totalScheduledCourses = scheduledCourses.length;

  // Helper function to convert time string to minutes
  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  // Helper function to convert minutes to time string
  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  };

  // Handle course movement in the schedule grid
  const handleCourseMove = (
    courseId: number,
    newSlot: { day: string; startTime: string }
  ) => {
    setScheduledCourses((prev) =>
      prev.map((course) => {
        if (course.id === courseId) {
          // Find the original duration from the first schedule slot
          const originalDuration = course.schedule[0]?.duration || 60;
          const startMinutes = timeToMinutes(newSlot.startTime);
          const endMinutes = startMinutes + originalDuration;
          const endTime = minutesToTime(endMinutes);

          return {
            ...course,
            schedule: [
              {
                day: newSlot.day,
                startTime: newSlot.startTime,
                endTime: endTime,
                duration: originalDuration,
              },
            ],
          };
        }
        return course;
      })
    );

    toast.success("Course schedule updated");
  };

  // Handle course click
  const handleCourseClick = (course: ScheduledCourse) => {
    toast.info(`Clicked on ${course.courseCode} - ${course.courseName}`);
  };

  // Handle scheduling unscheduled course
  const handleScheduleCourse = (course: any) => {
    setCourseToSchedule(course);
    setScheduleDialogOpen(true);
  };

  // Handle editing unscheduled course
  const handleEditCourse = (course: ClassWithDetails) => {
    toast.info(`Edit ${course.classCode} - ${course.className}`);
  };

  // Handle schedule form submission
  const handleScheduleSubmit = async (formData: any) => {
    if (!courseToSchedule) return;

    // Create schedule slots for selected days
    const scheduleSlots: ScheduleSlot[] = formData.days.map((day: string) => ({
      day,
      startTime: formData.startTime,
      endTime: formData.endTime,
      duration:
        timeToMinutes(formData.endTime) - timeToMinutes(formData.startTime),
    }));

    // Generate a random color for the course
    const colors = [
      "#3b82f6",
      "#10b981",
      "#f59e0b",
      "#8b5cf6",
      "#ef4444",
      "#06b6d4",
      "#84cc16",
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    // Create new scheduled course
    const newScheduledCourse: ClassWithDetails = {
      id: courseToSchedule.id,
      classCode: courseToSchedule.classCode,
      className: courseToSchedule.className,
      // instructor: formData.instructor,
      // room: formData.room,
      department: courseToSchedule.department,
      credits: courseToSchedule.credits,
      capacity: courseToSchedule.capacity,
      enrolled: courseToSchedule.enrolled,
      // color: randomColor,
      schedule: scheduleSlots,
    };

    const schduleData = {
      tutorId: courseToSchedule.tutorId,
      classId: courseToSchedule.id,
      schedules: scheduleSlots,
    };

    const result = await createSchedules(schduleData)

    console.log("new schedule", schduleData);
    console.log("result:", result);
    

    // Add to scheduled courses and remove from unscheduled
    setScheduledCourses((prev) => [...prev, newScheduledCourse]);
    setUnscheduledCourses((prev) =>
      prev.filter((c) => c.id !== courseToSchedule.id)
    );

    toast.success(
      `${courseToSchedule.classCode} has been scheduled successfully`
    );
  };

  // Handle conflict resolution
  const handleResolveConflict = (conflict: any) => {
    toast.info(`Resolving conflict: ${conflict.message}`);
  };

  // Clear all filters
  const handleClearFilters = () => {
    setSelectedDepartment(undefined);
    setSelectedInstructor(undefined);
    setSelectedRoom(undefined);
  };

  // my functions
  const fetchClasses = async () => {
    try {
      const response = await fetch("/api/classes");
      const result = await response.json();

      if (result.success) {
        console.log("Classes:", result.data);
        console.log("Total classes:", result.total);
        return result;
      }
    } catch (error) {
      console.error("Failed to fetch classes:", error);
    }
  };

  React.useEffect(() => {
    const fetchData = async () => {
      const classResponse = await fetchClasses();
      setClasses(classResponse?.data || []);
    };
    fetchData();
  }, []);

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Course Scheduling
          </h1>
          <p className="text-muted-foreground">
            Visual course scheduling with conflict detection
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Scheduled Courses
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalScheduledCourses}</div>
            <p className="text-xs text-muted-foreground">
              {/* {totalUnscheduledCourses} pending scheduling */}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Schedule Conflicts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {/* {highPriorityConflicts} */}
            </div>
            <p className="text-xs text-muted-foreground">
              {/* {conflicts.length - highPriorityConflicts} low priority */}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Enrollment
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {/* <div className="text-2xl font-bold">{totalEnrollment}</div> */}
            <p className="text-xs text-muted-foreground">
              Across all scheduled courses
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Room Utilization
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85%</div>
            <p className="text-xs text-muted-foreground">Average room usage</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Schedule Grid */}
        <div className="lg:col-span-full">
          <Tabs defaultValue="table" className="space-y-6">
            <TabsList>
              <TabsTrigger value="table" className="flex items-center gap-2">
                <Table className="h-4 w-4" />
                schedule Table
              </TabsTrigger>
              <TabsTrigger value="schedule" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule Grid
              </TabsTrigger>
            </TabsList>

            <TabsContent value="table">
              <ScheduleTable
                data={classes}
                onScheduleCourse={handleScheduleCourse}
                onEditCourse={handleEditCourse}
                rooms={data.rooms}
              />
            </TabsContent>

            <TabsContent value="schedule">
              {/* <ScheduleGrid
                timeSlots={data.timeSlots}
                days={data.days}
                scheduledCourses={scheduledCourses}
                conflicts={conflicts}
                onCourseMove={handleCourseMove}
                onCourseClick={handleCourseClick}
                selectedDepartment={selectedDepartment}
                selectedInstructor={selectedInstructor}
                selectedRoom={selectedRoom}
              /> */}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Schedule Course Dialog */}
      <ScheduleCourseDialog
        open={scheduleDialogOpen}
        onOpenChange={setScheduleDialogOpen}
        onSubmit={handleScheduleSubmit}
        course={courseToSchedule}
        timeSlots={data.timeSlots}
        days={data.days}
        rooms={data.rooms}
        instructors={data.instructors}
      />
    </div>
  );
}
