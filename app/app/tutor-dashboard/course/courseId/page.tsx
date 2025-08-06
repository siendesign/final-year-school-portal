import { AssignmentsOverview } from "@/components/assignments-overview"
import { CourseAnalytics } from "@/components/course-analytics"
import { CourseAnnouncements } from "@/components/course-announcements"
import { CourseHeader } from "@/components/course-header"
import { StudentsList } from "@/components/students-list"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import courseData from "./data.json"

export default function CourseDetailsPage() {
  const { course, students, assignments, announcements, gradeDistribution, attendanceData } = courseData

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Course Header */}
      <CourseHeader course={course} />

      {/* Course Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <AssignmentsOverview assignments={assignments.slice(0, 2)} />
            </div>
            <div className="space-y-6">
              <CourseAnnouncements announcements={announcements.slice(0, 3)} />
            </div>
          </div>
          <CourseAnalytics gradeDistribution={gradeDistribution} attendanceData={attendanceData} />
        </TabsContent>

        <TabsContent value="students">
          <StudentsList students={students} />
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentsOverview assignments={assignments} />
        </TabsContent>

        <TabsContent value="analytics">
          <CourseAnalytics gradeDistribution={gradeDistribution} attendanceData={attendanceData} />
        </TabsContent>

        <TabsContent value="announcements">
          <CourseAnnouncements announcements={announcements} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
