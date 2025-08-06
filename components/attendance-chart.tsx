"use client"

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface AttendanceData {
  week: string
  attended: number
  total: number
}

interface AttendanceChartProps {
  data: AttendanceData[]
}

const chartConfig = {
  attended: {
    label: "Attended",
    color: "hsl(var(--chart-1))",
  },
  missed: {
    label: "Missed",
    color: "hsl(var(--chart-2))",
  },
}

export function AttendanceChart({ data }: AttendanceChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    missed: item.total - item.attended,
    attendanceRate: ((item.attended / item.total) * 100).toFixed(1),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Attendance Trend</CardTitle>
        <CardDescription>Your attendance pattern over the past 8 weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => [value, name === "attended" ? "Classes Attended" : "Classes Missed"]}
                    labelFormatter={(label) => `${label}`}
                  />
                }
              />
              <Bar dataKey="attended" stackId="a" fill="var(--color-attended)" />
              <Bar dataKey="missed" stackId="a" fill="var(--color-missed)" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
