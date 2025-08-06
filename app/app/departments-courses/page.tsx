"use client";

import * as React from "react";
import { Building2, BookOpen, GraduationCap, Users } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DepartmentsTable } from "@/components/departments-table";
import { CoursesTable } from "@/components/courses-table";
import { AddDepartmentDialog } from "@/components/add-department-dialog";
import { AddCourseDialog } from "@/components/add-course-dialog";

// Import data
import data from "./data.json";
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from "@/controllers/actions/department";
import { useDepartmentsForSelect } from "@/hooks/useDepartmentsForSelect";
import { createCourse, useCourses } from "@/controllers/actions/courses";
import {
  addCourse,
  deleteCourse,
  fetchCourses,
  updateCourse,
} from "@/controllers/actions/class";

interface Departmentext {
  id: number;
  name: string;
  code: string;
  description: string;
  head: string;
  email: string;
  phone: string;
  location: string;
  established: string;
  totalCourses: number;
  totalStudents: number;
  status: string;
}

interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
  head: string;
  email: string;
  phone: string;
  location: string;
  established: string;
  status: "ACTIVE" | "INACTIVE";
  totalCourses: number;
  totalStudents: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface Course {
  id?: number;
  code: string;
  name: string;
  department: string;
  departmentId?: number;
  credits: number;
  duration: string;
  level: string;
  description: string;
  prerequisites: string[];
  instructor: string;
  schedule: string;
  room: string;
  capacity: number;
  enrolled: number;
  status: "ACTIVE" | "SCHEDULED";
  semester: string;
}

export default function DepartmentsCoursesPage() {
  const [departments, setDepartments] = React.useState<Department[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [departmentDialogOpen, setDepartmentDialogOpen] = React.useState(false);
  const [courseDialogOpen, setCourseDialogOpen] = React.useState(false);
  const [editingDepartment, setEditingDepartment] =
    React.useState<Departmentext | null>(null);
  const [editingCourse, setEditingCourse] = React.useState<Course | null>(null);

  // Statistics
  const totalDepartments = departments.length;
  const activeDepartments = departments.filter(
    (d) => d.status === "ACTIVE"
  ).length;
  const totalCourses = courses?.length;
  const activeCourses = courses.filter((c) => c.status === "ACTIVE").length;
  const totalEnrollment = courses.reduce(
    (sum, course) => sum + course.enrolled,
    0
  );
  const averageEnrollment =
    totalCourses > 0 ? Math.round(totalEnrollment / totalCourses) : 0;

  // hook to fetch departments for select options

  React.useEffect(() => {
    handleFetchDepartments();
    handleFetchClasses();
  }, []);

  // Department handlers
  async function handleFetchDepartments() {
    const dptData = await getDepartments();
    console.log("Fetched departments:", dptData);
    const departmentsArray = Array.isArray(dptData.data)
      ? dptData.data
      : dptData.data
      ? [dptData.data]
      : [];
    setDepartments(departmentsArray);
  }

  async function handleFetchClasses() {
    const classData = await fetchCourses();
    console.log("Fetched classes:", classData);
    const classesArray = Array.isArray(classData)
      ? classData
      : classData
      ? [classData]
      : [];
    setCourses(classesArray);
  }
  const handleAddDepartment = () => {
    setEditingDepartment(null);
    setDepartmentDialogOpen(true);
  };

  const handleEditDepartment = (department: Departmentext) => {
    setEditingDepartment(department);
    setDepartmentDialogOpen(true);
  };

  const handleViewDepartment = (department: Departmentext) => {
    toast.info(`Viewing details for ${department.name}`);
  };

  const handleDeleteDepartment = (department: Departmentext) => {
    setDepartments((prev) => prev.filter((d) => d.id !== department.id));
    deleteDepartment(department.id);
    handleFetchDepartments();
    toast.success(`${department.name} has been deleted`);
  };

  const handleDepartmentSubmit = async (formData: any) => {
    if (editingDepartment) {
      // Update existing department
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === editingDepartment.id ? { ...d, ...formData } : d
        )
      );
      console.log("Updating department:", formData);
      updateDepartment(formData);
      handleFetchDepartments();
      toast.success("Department updated successfully");
    } else {
      // Add new department
      const newDepartment: Department = {
        ...formData,
      };

      const response = await createDepartment(newDepartment);

      if (!response.success) {
        toast.error(`Failed to create department: ${response.error}`);
        return;
      }
      console.log("Adding new department:", response);

      setDepartments((prev) => [...prev, newDepartment]);
      handleFetchDepartments();
      toast.success("Department created successfully");
    }
  };

  // Course handlers
  const handleAddCourse = () => {
    setEditingCourse(null);
    setCourseDialogOpen(true);
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseDialogOpen(true);
  };

  const handleViewCourse = (course: Course) => {
    toast.info(`Viewing details for ${course.name}`);
  };

  const handleDeleteCourse = (course: Course) => {
    console.log("Deleting course:", course);

    setCourses((prev) => prev.filter((c) => c.id !== course.id));
    deleteCourse(course?.id);
    handleFetchClasses();
    toast.success(`${course.name} has been deleted`);
  };

  const handleCourseSubmit = async (formData: any) => {
    const department = departments.find(
      (d) => d.id === Number.parseInt(formData.departmentId)
    );

    if (editingCourse) {
      // Update existing course
      setCourses((prev) =>
        prev.map((c) =>
          c.id === editingCourse.id
            ? {
                ...c,
                ...formData,
                department: department?.name || "",
                enrolled: c.enrolled, // Keep existing enrollment
              }
            : c
        )
      );

      console.log("Updating course:", formData);
      console.log("to edit", editingCourse);
      const newData = {
        id: editingCourse.id,
        ...formData,
        department: department?.name || "",
        enrolled: editingCourse.enrolled, // Keep existing enrollment
      };

      console.log("New data to update:", newData);

      if (editingCourse.id !== undefined) {
        const response = await updateCourse(editingCourse.id, newData);
      }

      handleFetchClasses();

      toast.success("Course updated successfully");
    } else {
      // Add new course
      const newCourse: Course = {
        // id: Math.max(...courses.map((c) => c.id)) + 1,
        ...formData,
        department: department?.name || "",
        enrolled: 0,
      };
      alert("Please check the console for the new course details");
      console.log("Adding new course:", newCourse);
      const response = addCourse(newCourse);
      console.log("Course creation response:", response);
      handleFetchClasses();
      setCourses((prev) => [...prev, newCourse]);
      toast.success("Course created successfully");
    }
  };

  // Get available courses for prerequisites (excluding current course being edited)
  const availableCourses = courses
    .filter((c) => (editingCourse ? c.id !== editingCourse.id : true))
    .map((c) => ({ code: c.code, name: c.name }));

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Departments & Courses
          </h1>
          <p className="text-muted-foreground">
            Manage academic departments and course offerings
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Departments
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDepartments}</div>
            <p className="text-xs text-muted-foreground">
              {activeDepartments} active departments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">
              {activeCourses} active courses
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
            <div className="text-2xl font-bold">{totalEnrollment}</div>
            <p className="text-xs text-muted-foreground">Across all courses</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg. Enrollment
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageEnrollment}</div>
            <p className="text-xs text-muted-foreground">Students per course</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="departments" className="space-y-6">
        <TabsList>
          <TabsTrigger value="departments" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Departments
          </TabsTrigger>
          <TabsTrigger value="courses" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Courses
          </TabsTrigger>
        </TabsList>

        <TabsContent value="departments">
          <DepartmentsTable
            data={departments}
            onAddDepartment={handleAddDepartment}
            onEditDepartment={handleEditDepartment}
            onViewDepartment={handleViewDepartment}
            onDeleteDepartment={handleDeleteDepartment}
          />
        </TabsContent>

        <TabsContent value="courses">
          <CoursesTable
            data={courses}
            departments={departments.map((d) => ({ id: d.id, name: d.name }))}
            onAddCourse={handleAddCourse}
            onEditCourse={handleEditCourse}
            onViewCourse={handleViewCourse}
            onDeleteCourse={handleDeleteCourse}
          />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <AddDepartmentDialog
        open={departmentDialogOpen}
        onOpenChange={setDepartmentDialogOpen}
        onSubmit={handleDepartmentSubmit}
        department={editingDepartment}
      />

      <AddCourseDialog
        open={courseDialogOpen}
        onOpenChange={setCourseDialogOpen}
        onSubmit={handleCourseSubmit}
        course={editingCourse}
        departments={departments.map((d) => ({ id: d.id, name: d.name }))}
        instructors={data.instructors}
        rooms={data.rooms}
        availableCourses={availableCourses}
      />
    </div>
  );
}
