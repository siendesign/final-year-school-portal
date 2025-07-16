import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/auth"; // Adjust as needed

export function requireAuth(
  handler: (req: NextRequest, sessionData: any) => Promise<NextResponse>
) {
  return async function (req: NextRequest) {
    try {
      const authHeader = req.headers.get("authorization");

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return NextResponse.json(
          { error: "Authentication required" },
          { status: 401 }
        );
      }

      const token = authHeader.substring(7);
      const sessionData = await validateSession(token);

      if (!sessionData) {
        return NextResponse.json(
          { error: "Invalid or expired session" },
          { status: 401 }
        );
      }

      // Pass sessionData to the handler
      return handler(req, sessionData);
    } catch (error) {
      return NextResponse.json(
        { error: "Authentication failed" },
        { status: 401 }
      );
    }
  };
}
