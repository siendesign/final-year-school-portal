"use client"

import { AlertCircleIcon, CheckCircleIcon, ClockIcon, FileTextIcon, GraduationCapIcon, UsersIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PendingTask {
  id: number
  type: string
  title: string
  course: string
  dueDate: string
  priority: string
  count: number
}

interface PendingTasksProps {
  tasks: PendingTask[]
}

export function PendingTasks({ tasks }: PendingTasksProps) {
  const getTaskIcon = (type: string) => {
    switch (type) {
      case "grading":
        return <GraduationCapIcon className="h-4 w-4" />
      case "assignment":
        return <FileTextIcon className="h-4 w-4" />
      case "meeting":
        return <UsersIcon className="h-4 w-4" />
      default:
        return <ClockIcon className="h-4 w-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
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
    <Card>
      <CardHeader>
        <CardTitle>Pending Tasks</CardTitle>
        <CardDescription>Tasks that require your attention</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CheckCircleIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>All caught up! No pending tasks.</p>
          </div>
        ) : (
          tasks.map((task) => {
            const daysUntilDue = getDaysUntilDue(task.dueDate)
            const isOverdue = daysUntilDue < 0
            const isDueSoon = daysUntilDue <= 2 && daysUntilDue >= 0

            return (
              <div key={task.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    {getTaskIcon(task.type)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium truncate">{task.title}</h4>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(task.priority)} variant="secondary">
                        {task.priority}
                      </Badge>
                      {(isOverdue || isDueSoon) && <AlertCircleIcon className="h-4 w-4 text-red-500" />}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">
                      Course: <span className="font-medium">{task.course}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Due: <span className="font-medium">{new Date(task.dueDate).toLocaleDateString()}</span>
                      {isOverdue && <span className="text-red-500 ml-1">(Overdue)</span>}
                      {isDueSoon && !isOverdue && <span className="text-yellow-600 ml-1">(Due Soon)</span>}
                    </div>
                    {task.count > 1 && (
                      <div className="text-sm text-muted-foreground">
                        Items: <span className="font-medium">{task.count}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                    <Button size="sm">{task.type === "grading" ? "Start Grading" : "Complete Task"}</Button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
