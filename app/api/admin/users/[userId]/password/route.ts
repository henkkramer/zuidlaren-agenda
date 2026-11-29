import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { parseAdminUserPassword } from "@/lib/admin-user-input";
import { adminUserSelect, adminUserWriteConflict } from "@/lib/admin-users";
import { rejectCrossOriginMutation } from "@/lib/csrf";
import { hashPassword } from "@/lib/password-auth";
import { prisma } from "@/lib/prisma";
import { accessDeniedResponse, badRequestResponse } from "@/lib/route-helpers";

type UserContext = { params: Promise<{ userId: string }> };

export async function PATCH(request: Request, context: UserContext) {
  const csrfResponse = rejectCrossOriginMutation(request);
  if (csrfResponse) return csrfResponse;

  const admin = await requireAdmin();
  if (!admin.ok) return accessDeniedResponse(admin);

  let input;
  try {
    input = parseAdminUserPassword((await request.json()) ?? {});
  } catch (error) {
    return badRequestResponse(error instanceof Error ? error.message : "Ongeldige aanvraag");
  }

  const { userId } = await context.params;
  const existing = await prisma.user.findUnique({
    where: { id: userId },
    select: { credentialLogin: true },
  });
  if (!existing) return NextResponse.json({ error: "Gebruiker niet gevonden" }, { status: 404 });
  if (!existing.credentialLogin && !input.credentialLogin) {
    return badRequestResponse("Vul een gebruikersnaam in voor dit account");
  }

  const passwordHash = hashPassword(input.password);
  try {
    const user = await prisma.$transaction(async (tx) => {
      const [updated] = await tx.user.updateManyAndReturn({
        where: { id: userId, credentialLogin: existing.credentialLogin },
        data: {
          credentialLogin: existing.credentialLogin ?? input.credentialLogin,
          mustChangePassword: true,
          passwordHash,
        },
        select: adminUserSelect,
      });
      if (!updated) return null;

      await tx.auditLog.create({
        data: {
          action: "admin.user.password.reset",
          actorId: admin.userId,
          targetId: updated.id,
          targetType: "User",
        },
      });
      return updated;
    });
    if (!user) return NextResponse.json({ error: "Het account is gewijzigd. Vernieuw de pagina en probeer opnieuw." }, { status: 409 });
    return NextResponse.json({ user });
  } catch (error) {
    if (adminUserWriteConflict(error)) {
      return NextResponse.json({ error: "Deze gebruikersnaam is al in gebruik" }, { status: 409 });
    }
    throw error;
  }
}
