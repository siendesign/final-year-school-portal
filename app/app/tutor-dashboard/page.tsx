import { PendingTasks } from "@/components/pending-tasks"
import { RecentStudentActivity } from "@/components/recent-student-activity" 
import { StudentPerformanceChart } from "@/components/student-performance-chart"
import { TutorCourseCards } from "@/components/tutor-course-cards"
import { TutorOverviewCards } from "@/components/tutor-overview-cards"
import { TutorSchedule } from "@/components/tutor-schedule"

import dashboardData from "./data.json"
 
export default function TutorDashboardPage() {
  const { tutor, courses, todaySchedule, pendingTasks, studentPerformance, recentStudentActivity } = dashboardData

  // Calculate totals
  const totalStudents = courses.reduce((sum, course) => sum + course.enrolledStudents, 0)
  const averageAttendance = courses.reduce((sum, course) => sum + course.averageAttendance, 0) / courses.length

  return (
    <div className="container mx-auto py-6 space-y-6 px-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {tutor.name}!</h1>
        <p className="text-muted-foreground">Here's your teaching overview for the {tutor.department} department</p>
      </div>

      {/* Overview Cards */}
      <TutorOverviewCards
        totalCourses={courses.length}
        totalStudents={totalStudents}
        averageAttendance={averageAttendance}
        todayClasses={todaySchedule.length}
      />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Schedule and Performance */}
        <div className="lg:col-span-2 space-y-6">
          <TutorSchedule schedule={todaySchedule} />
          <StudentPerformanceChart data={studentPerformance} />
        </div>

        {/* Right Column - Tasks and Activity */}
        <div className="space-y-6">
          <PendingTasks tasks={pendingTasks} />
          <RecentStudentActivity activities={recentStudentActivity} />
        </div>
      </div>

      {/* Course Cards */}
      <TutorCourseCards courses={courses} />
    </div>
  )
}
