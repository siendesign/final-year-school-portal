"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from "recharts"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface PerformanceData {
  week: string
  attendance: number
  averageGrade: number
}

interface StudentPerformanceChartProps {
  data: PerformanceData[]
}

const chartConfig = {
  attendance: {
    label: "Attendance %",
    color: "hsl(var(--chart-1))",
  },
  averageGrade: {
    label: "Average Grade %",
    color: "hsl(var(--chart-2))",
  },
}

export function StudentPerformanceChart({ data }: StudentPerformanceChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Performance Trends</CardTitle>
        <CardDescription>Attendance and grade trends across all your courses</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis domain={[0, 100]} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => [`${value}%`, name === "attendance" ? "Attendance" : "Average Grade"]}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="attendance"
                stroke="var(--color-attendance)"
                strokeWidth={2}
                dot={{ fill: "var(--color-attendance)" }}
              />
              <Line
                type="monotone"
                dataKey="averageGrade"
                stroke="var(--color-averageGrade)"
                strokeWidth={2}
                dot={{ fill: "var(--color-averageGrade)" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
