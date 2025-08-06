"use client"

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface GradeDistribution {
  grade: string
  count: number
  percentage: number
}

interface AttendanceData {
  week: string
  present: number
  absent: number
  percentage: number
}

interface CourseAnalyticsProps {
  gradeDistribution: GradeDistribution[]
  attendanceData: AttendanceData[]
}

const gradeColors = {
  A: "#22c55e",
  B: "#3b82f6",
  C: "#f59e0b",
  D: "#ef4444",
  F: "#dc2626",
}

const chartConfig = {
  present: {
    label: "Present",
    color: "hsl(var(--chart-1))",
  },
  absent: {
    label: "Absent",
    color: "hsl(var(--chart-2))",
  },
  percentage: {
    label: "Attendance %",
    color: "hsl(var(--chart-3))",
  },
}

export function CourseAnalytics({ gradeDistribution, attendanceData }: CourseAnalyticsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Grade Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Grade Distribution</CardTitle>
          <CardDescription>Current grade breakdown for all students</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={gradeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="grade" />
                <YAxis />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => [
                        `${value} students (${gradeDistribution.find((g) => g.count === value)?.percentage.toFixed(1)}%)`,
                        "Count",
                      ]}
                    />
                  }
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={gradeColors[entry.grade as keyof typeof gradeColors]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Attendance Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Trends</CardTitle>
          <CardDescription>Weekly attendance patterns over the semester</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => [
                        name === "percentage" ? `${value}%` : `${value} students`,
                        name === "percentage" ? "Attendance Rate" : name === "present" ? "Present" : "Absent",
                      ]}
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  stroke="var(--color-percentage)"
                  strokeWidth={3}
                  dot={{ fill: "var(--color-percentage)", strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Grade Distribution Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Grade Distribution Overview</CardTitle>
          <CardDescription>Visual breakdown of student performance</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={gradeDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="count"
                  label={({ grade, percentage }) => `${grade}: ${percentage.toFixed(1)}%`}
                >
                  {gradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={gradeColors[entry.grade as keyof typeof gradeColors]} />
                  ))}
                </Pie>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name, props) => [
                        `${value} students (${props.payload?.percentage.toFixed(1)}%)`,
                        `Grade ${props.payload?.grade}`,
                      ]}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Attendance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Summary</CardTitle>
          <CardDescription>Present vs absent students by week</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => [`${value} students`, name === "present" ? "Present" : "Absent"]}
                    />
                  }
                />
                <Bar dataKey="present" stackId="a" fill="var(--color-present)" />
                <Bar dataKey="absent" stackId="a" fill="var(--color-absent)" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
