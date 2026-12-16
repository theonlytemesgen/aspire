import { getAuth } from "@/lib/auth/server";

// Neon Managed Auth exposes all five Better Auth HTTP methods. Keep this
// same-origin proxy so the browser client can set and read ASPIRE cookies.
function handlers() {
  return getAuth().handler();
}

export function GET(request: Request) {
  return handlers().GET(request);
}

export function POST(request: Request) {
  return handlers().POST(request);
}

export function PUT(request: Request) {
  return handlers().PUT(request);
}

export function PATCH(request: Request) {
  return handlers().PATCH(request);
}

export function DELETE(request: Request) {
  return handlers().DELETE(request);
}
