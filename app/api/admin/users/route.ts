import { type NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { shouldPromoteAdminUser } from "@/lib/admin-email";
import { parseAdminUserCreate } from "@/lib/admin-user-input";
import { adminUserSelect, adminUserWriteConflict, getAdminUsers } from "@/lib/admin-users";
import { rejectCrossOriginMutation } from "@/lib/csrf";
import { hashPassword } from "@/lib/password-auth";
import { prisma } from "@/lib/prisma";
import { parseCursorPagination } from "@/lib/public-activity-pagination";
import { accessDeniedResponse, badRequestResponse } from "@/lib/route-helpers";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();

  if (!admin.ok) {
    return accessDeniedResponse(admin);
  }

  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim().slice(0, 120) ?? "";
  const { cursor, limit } = parseCursorPagination(params, { defaultLimit: 100, maxLimit: 100 });
  const page = await getAdminUsers(query, cursor, params.has("limit") ? limit : 100);

  return NextResponse.json({ users: page.items, nextCursor: page.nextCursor });
}

export async function POST(request: Request) {
  const csrfResponse = rejectCrossOriginMutation(request);
  if (csrfResponse) return csrfResponse;

  const admin = await requireAdmin();
  if (!admin.ok) return accessDeniedResponse(admin);

  let input;
  try {
    input = parseAdminUserCreate((await request.json()) ?? {});
  } catch (error) {
    return badRequestResponse(error instanceof Error ? error.message : "Ongeldige aanvraag");
  }

  if (shouldPromoteAdminUser(input.email)) {
    return badRequestResponse("Dit e-mailadres is gereserveerd voor de ingestelde beheerder");
  }

  const conflict = () => NextResponse.json({ error: "Dit e-mailadres of deze gebruikersnaam is al in gebruik" }, { status: 409 });
  const existing = await prisma.user.findFirst({
    where: { email: { equals: input.email, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) return conflict();

  const { password, ...profile } = input;
  const passwordHash = hashPassword(password);
  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { ...profile, passwordHash, mustChangePassword: true },
        select: adminUserSelect,
      });
      await tx.auditLog.create({
        data: {
          action: "admin.user.create",
          actorId: admin.userId,
          targetId: created.id,
          targetType: "User",
        },
      });
      return created;
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (adminUserWriteConflict(error)) return conflict();
    throw error;
  }
}
