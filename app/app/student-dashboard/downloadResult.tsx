import { Button } from "@/components/ui/button";
import { StudentDetails } from "./page"; // Adjust import path as needed

// Function to download student results as PDF
export const downloadStudentResultsPDF = (studentDetails: StudentDetails) => {
  // Create HTML content for PDF
  const htmlContent = `
  <!DOCTYPE html>
  <html>
  <head>
      <title>Student Results Report</title>
      <style>
          @media print {
              body { -webkit-print-color-adjust: exact; }
          }
          
          body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 0;
              padding: 20px;
              background-color: white;
              color: #333;
              line-height: 1.4;
          }
          
          .header { 
              background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
              color: white; 
              padding: 25px; 
              border-radius: 10px;
              margin-bottom: 25px;
              text-align: center;
          }
          
          .header h1 {
              margin: 0 0 8px 0;
              font-size: 28px;
              font-weight: bold;
          }
          
          .header p {
              margin: 0;
              font-size: 14px;
              opacity: 0.9;
          }
          
          .student-info {
              background: #f8fafc;
              border: 2px solid #e2e8f0;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 25px;
          }
          
          .info-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
          }
          
          .info-item {
              background: white;
              padding: 12px;
              border-radius: 6px;
              border-left: 4px solid #2563eb;
          }
          
          .info-label {
              font-size: 12px;
              color: #64748b;
              text-transform: uppercase;
              font-weight: 600;
              margin-bottom: 4px;
          }
          
          .info-value {
              font-size: 14px;
              font-weight: 600;
              color: #1e293b;
          }
          
          .results-section {
              margin-bottom: 20px;
          }
          
          .section-title {
              font-size: 20px;
              font-weight: bold;
              color: #1e293b;
              margin-bottom: 15px;
              padding-bottom: 8px;
              border-bottom: 2px solid #e2e8f0;
          }
          
          table { 
              width: 100%; 
              border-collapse: collapse; 
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
              margin-bottom: 20px;
          }
          
          th { 
              background: #f1f5f9;
              color: #475569;
              font-weight: 600;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              padding: 12px 8px;
              text-align: left;
              border-bottom: 2px solid #e2e8f0;
          }
          
          td { 
              padding: 10px 8px;
              font-size: 13px;
              border-bottom: 1px solid #f1f5f9;
          }
          
          tr:nth-child(even) { 
              background-color: #fafafa; 
          }
          
          .class-code {
              font-weight: bold;
              color: #2563eb;
          }
          
          .grade-cell {
              font-weight: bold;
              text-align: center;
              padding: 6px 8px;
              border-radius: 4px;
          }
          
          .grade-a { 
              background-color: #dcfce7; 
              color: #166534; 
          }
          
          .grade-b { 
              background-color: #dbeafe; 
              color: #1d4ed8; 
          }
          
          .grade-c { 
              background-color: #fef3c7; 
              color: #d97706; 
          }
          
          .grade-d { 
              background-color: #fed7d7; 
              color: #dc2626; 
          }
          
          .grade-f { 
              background-color: #fee2e2; 
              color: #dc2626; 
          }
          
          .attendance-cell {
              text-align: center;
          }
          
          .attendance-good { color: #059669; font-weight: 600; }
          .attendance-fair { color: #d97706; font-weight: 600; }
          .attendance-poor { color: #dc2626; font-weight: 600; }
          
          .status-cell {
              text-align: center;
          }
          
          .status-enrolled { 
              background-color: #dcfce7; 
              color: #166534; 
              padding: 4px 8px; 
              border-radius: 4px; 
              font-size: 11px;
              font-weight: 600;
          }
          
          .summary-stats {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 15px;
              margin-top: 20px;
          }
          
          .stat-card {
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
          }
          
          .stat-number {
              font-size: 24px;
              font-weight: bold;
              color: #2563eb;
              margin-bottom: 5px;
          }
          
          .stat-label {
              font-size: 12px;
              color: #64748b;
              text-transform: uppercase;
              font-weight: 600;
          }
          
          .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              text-align: center;
              color: #64748b;
              font-size: 12px;
          }
          
          .generated-info {
              margin-bottom: 10px;
          }
          
          .disclaimer {
              font-style: italic;
              color: #475569;
          }
      </style>
  </head>
  <body>
      <div class="header">
          <h1>Academic Results Report</h1>
          <p>Official Student Transcript</p>
      </div>
      
      <div class="student-info">
          <div class="info-grid">
              <div class="info-item">
                  <div class="info-label">Student ID</div>
                  <div class="info-value">${studentDetails.studentId}</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Full Name</div>
                  <div class="info-value">${studentDetails.firstName} ${
    studentDetails.lastName
  }</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Email</div>
                  <div class="info-value">${studentDetails.email}</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Academic Year</div>
                  <div class="info-value">Year ${studentDetails.year}</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Current Semester</div>
                  <div class="info-value">Semester ${
                    studentDetails.semester
                  }</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Current GPA</div>
                  <div class="info-value">${
                    studentDetails.gpa ? studentDetails.gpa.toFixed(2) : "N/A"
                  }</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Major</div>
                  <div class="info-value">${
                    studentDetails.major || "Not Declared"
                  }</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Status</div>
                  <div class="info-value">${studentDetails.status}</div>
              </div>
              <div class="info-item">
                  <div class="info-label">Enrollment Date</div>
                  <div class="info-value">${new Date(
                    studentDetails.enrollmentDate
                  ).toLocaleDateString()}</div>
              </div>
          </div>
      </div>
  
      <div class="results-section">
          <h2 class="section-title">Course Results</h2>
          <table>
              <thead>
                  <tr>
                      <th style="width: 8%;">S/N</th>
                      <th style="width: 12%;">Course Code</th>
                      <th style="width: 25%;">Course Name</th>
                      <th style="width: 15%;">Subject</th>
                      <th style="width: 8%;">Credits</th>
                      <th style="width: 12%;">Midterm</th>
                      <th style="width: 12%;">Final</th>
                      <th style="width: 8%;">Attendance</th>
                  </tr>
              </thead>
              <tbody>
                  ${studentDetails.enrolledClasses
                    .map((classItem, index) => {
                      const getGradeClass = (grade: string | null) => {
                        if (!grade || grade === "N/A") return "";
                        const g = grade.toLowerCase();
                        if (g === "a" || g === "a+" || g === "a-")
                          return "grade-a";
                        if (g === "b" || g === "b+" || g === "b-")
                          return "grade-b";
                        if (g === "c" || g === "c+" || g === "c-")
                          return "grade-c";
                        if (g === "d" || g === "d+" || g === "d-")
                          return "grade-d";
                        if (g === "f") return "grade-f";
                        return "";
                      };

                      const getAttendanceClass = (
                        attendance: number | null
                      ) => {
                        if (!attendance) return "";
                        if (attendance >= 80) return "attendance-good";
                        if (attendance >= 60) return "attendance-fair";
                        return "attendance-poor";
                      };

                      return `
                          <tr>
                              <td style="text-align: center;">${index + 1}</td>
                              <td class="class-code">${classItem.classCode}</td>
                              <td>${classItem.className}</td>
                              <td>${classItem.subject.name}</td>
                              <td style="text-align: center;">${
                                classItem.credits
                              }</td>
                              <td class="grade-cell ${getGradeClass(
                                classItem.midtermGrade
                              )}">${classItem.midtermGrade || "N/A"}</td>
                              <td class="grade-cell ${getGradeClass(
                                classItem.finalGrade
                              )}">${classItem.finalGrade || "N/A"}</td>
                              <td class="attendance-cell ${getAttendanceClass(
                                classItem.attendancePercentage
                              )}">${
                        classItem.attendancePercentage
                          ? `${classItem.attendancePercentage}%`
                          : "N/A"
                      }</td>
                          </tr>
                      `;
                    })
                    .join("")}
              </tbody>
          </table>
      </div>
      
      <div class="summary-stats">
          <div class="stat-card">
              <div class="stat-number">${
                studentDetails.academicStats.totalClassesEnrolled
              }</div>
              <div class="stat-label">Total Courses</div>
          </div>
          <div class="stat-card">
              <div class="stat-number">${
                studentDetails.academicStats.activeClasses
              }</div>
              <div class="stat-label">Active Courses</div>
          </div>
          <div class="stat-card">
              <div class="stat-number">${
                studentDetails.academicStats.completedClasses
              }</div>
              <div class="stat-label">Completed</div>
          </div>
          <div class="stat-card">
              <div class="stat-number">${
                studentDetails.academicStats.overallAttendanceRate
                  ? Math.round(
                      studentDetails.academicStats.overallAttendanceRate
                    ) + "%"
                  : "N/A"
              }</div>
              <div class="stat-label">Overall Attendance</div>
          </div>
      </div>
      
      <div class="footer">
          <div class="generated-info">
              <strong>Generated on:</strong> ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
          </div>
          <div class="disclaimer">
              This is an official academic transcript. Please retain this document for your records.
          </div>
      </div>
  </body>
  </html>`;

  // Create a new window for printing
  const printWindow = window.open("","#");
  if (!printWindow) {
    alert("Please allow pop-ups to download the PDF");
    return;
  }

  printWindow.document.write(htmlContent);
  printWindow.document.close();

  // Wait for content to load, then trigger print dialog
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
      // Close the window after printing
      printWindow.onafterprint = () => {
        printWindow.close();
      };
    }, 250);
  };
};

// React component for PDF download button
export const ResultsPDFDownloadButton = ({
  studentDetails,
}: {
  studentDetails: StudentDetails;
}) => {
  return (
    <Button onClick={() => downloadStudentResultsPDF(studentDetails)} variant={'secondary'}>
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      Download PDF Report
    </Button>
  );
};
