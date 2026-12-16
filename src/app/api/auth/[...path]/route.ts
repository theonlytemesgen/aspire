import { getAuth } from "@/lib/auth/server";

type AuthRouteContext = {
  params: Promise<{ path: string[] }>;
};

// Neon Managed Auth exposes all five Better Auth HTTP methods. Forward the
// Next.js catch-all context so the handler can resolve the remaining path.
function handlers() {
  return getAuth().handler();
}

export function GET(request: Request, context: AuthRouteContext) {
  return handlers().GET(request, context);
}

export function POST(request: Request, context: AuthRouteContext) {
  return handlers().POST(request, context);
}

export function PUT(request: Request, context: AuthRouteContext) {
  return handlers().PUT(request, context);
}

export function PATCH(request: Request, context: AuthRouteContext) {
  return handlers().PATCH(request, context);
}

export function DELETE(request: Request, context: AuthRouteContext) {
  return handlers().DELETE(request, context);
}
