"use client";
import { TutorsTable } from "@/components/tutors-table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import tutorsData from "./data.json";
import { useEffect, useState } from "react";
import { fetchTutorsApi } from "@/controllers/tutor";

export default function TutorsPage() {
  const [tutorsData, setTutorsData] = useState<any[]>([]);
  useEffect(() => {
    handleFetchTutor();
  }, []);
  const activeTutors = tutorsData.filter((t) => t.status === "ACTIVE");
  const averageRating =
    tutorsData.reduce((acc, tutor) => acc + tutor.rating, 0) /
    tutorsData.length;
  const totalStudents = tutorsData.reduce(
    (acc, tutor) => acc + tutor.studentsCount,
    0
  );
  const averageSalary =
    tutorsData.reduce(
      (acc, tutor) => acc + Number.parseInt(tutor.salary.replace(/[$,]/g, "")),
      0
    ) / tutorsData.length;

  async function handleFetchTutor() {
    const response = await fetchTutorsApi();
    console.log(response);
    setTutorsData(response.data);
  }

  return (
    <div className="container mx-auto p-6 space-y-6 ">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tutors</h1>
          <p className="text-muted-foreground">
            Manage tutor information, assignments, and performance tracking.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tutors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {tutorsData && tutorsData.length}
            </div>
            <p className="text-xs text-muted-foreground">+1 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Tutors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTutors.length}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((activeTutors.length / tutorsData.length) * 100)}% of
              total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Rating
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              ⭐ Across all tutors
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              Under tutor guidance
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tutor Management</CardTitle>
          <CardDescription>
            View, add, and manage tutor information, qualifications, and
            assignments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TutorsTable data={tutorsData && tutorsData} />
        </CardContent>
      </Card>
    </div>
  );
}
