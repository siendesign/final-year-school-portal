"use client"

import { CalendarIcon, CheckCircleIcon, ClockIcon, FileTextIcon, PlusIcon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

interface Assignment {
  id: string
  title: string
  type: string
  dueDate: string
  totalPoints: number
  status: string
  submissions: number
  totalStudents: number
  averageScore: number
  description: string
}

interface AssignmentsOverviewProps {
  assignments: Assignment[]
}

export function AssignmentsOverview({ assignments }: AssignmentsOverviewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "Active":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "Scheduled":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "Overdue":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Quiz":
        return <ClockIcon className="h-4 w-4" />
      case "Exam":
        return <CheckCircleIcon className="h-4 w-4" />
      case "Project":
        return <FileTextIcon className="h-4 w-4" />
      default:
        return <FileTextIcon className="h-4 w-4" />
    }
  }

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Assignments & Assessments</h3>
        <Button size="sm">
          <PlusIcon className="mr-2 h-4 w-4" />
          Create Assignment
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {assignments.map((assignment) => {
          const submissionRate = (assignment.submissions / assignment.totalStudents) * 100
          const daysUntilDue = getDaysUntilDue(assignment.dueDate)
          const isOverdue = daysUntilDue < 0
          const isDueSoon = daysUntilDue <= 3 && daysUntilDue >= 0

          return (
            <Card key={assignment.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      {getTypeIcon(assignment.type)}
                      {assignment.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {assignment.type}
                      </Badge>
                      <span>{assignment.totalPoints} points</span>
                    </CardDescription>
                  </div>
                  <Badge className={getStatusColor(assignment.status)} variant="secondary">
                    {assignment.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{assignment.description}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                    </div>
                    {isOverdue && <span className="text-red-500 font-medium">Overdue</span>}
                    {isDueSoon && !isOverdue && <span className="text-yellow-600 font-medium">Due Soon</span>}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Submissions</span>
                      <span className="font-medium">
                        {assignment.submissions}/{assignment.totalStudents} ({submissionRate.toFixed(1)}%)
                      </span>
                    </div>
                    <Progress value={submissionRate} className="h-2" />
                  </div>

                  {assignment.status === "Completed" && assignment.averageScore > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span>Class Average</span>
                      <span className="font-medium">{assignment.averageScore.toFixed(1)}%</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <UsersIcon className="h-4 w-4" />
                    <span>{assignment.totalStudents} students enrolled</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    View Details
                  </Button>
                  {assignment.status === "Active" && (
                    <Button size="sm" className="flex-1">
                      Grade Submissions
                    </Button>
                  )}
                  {assignment.status === "Scheduled" && (
                    <Button size="sm" className="flex-1">
                      Edit Assignment
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
