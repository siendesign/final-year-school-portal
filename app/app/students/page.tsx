"use client";
import { StudentsTable } from "@/components/students-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import studentsData from "./data.json";
import { getStudents } from "@/controllers/students";
import { use, useEffect, useState } from "react";

export default function StudentsPage() {
  const [data, setData] = useState([]);

  const fetchStudents = async () => {
    const student = await getStudents();
    if (!student.success) {
      console.error("Failed to fetch students:", student.error);
      return [];
    }

    console.log("Fetched students:", student.data);
    setData(student.data);
    return student.data;
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  return (
    <div className="container mx-auto py-6 space-y-6 px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">
            Manage student information, enrollment, and academic records.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.length}</div>
            <p className="text-xs text-muted-foreground">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {studentsData.filter((s) => s.status === "Active").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round(
                (studentsData.filter((s) => s.status === "Active").length /
                  studentsData.length) *
                  100
              )}
              % of total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              New This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">
              +100% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">11.2</div>
            <p className="text-xs text-muted-foreground">Across all students</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Student Management</CardTitle>
          <CardDescription>
            View, add, and manage student information and enrollment details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StudentsTable data={data} />
        </CardContent>
      </Card>
    </div>
  );
}
