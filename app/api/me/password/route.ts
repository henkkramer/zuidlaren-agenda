import { getCurrentSession } from "@/lib/auth";
import { rejectCrossOriginMutation } from "@/lib/csrf";
import { hashPassword, isValidNewPassword, verifyPassword } from "@/lib/password-auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: Request) {
  const csrfResponse = rejectCrossOriginMutation(request);
  if (csrfResponse) return csrfResponse;

  const session = await getCurrentSession();

  if (!session?.user?.id) {
    return Response.json({ error: "Niet ingelogd" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { currentPassword?: unknown; newPassword?: unknown } | null;
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!isValidNewPassword(newPassword) || newPassword === currentPassword) {
    return Response.json({ error: "Kies een ander wachtwoord van 8 tot 128 tekens" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, disabledAt: true, passwordHash: true },
  });

  if (user?.disabledAt) return Response.json({ error: "Account is niet actief" }, { status: 403 });

  if (!user?.passwordHash) {
    return Response.json({ error: "Dit account gebruikt geen wachtwoordlogin" }, { status: 400 });
  }

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    return Response.json({ error: "Huidig wachtwoord klopt niet" }, { status: 403 });
  }

  const result = await prisma.user.updateMany({
    where: { id: user.id, passwordHash: user.passwordHash, disabledAt: null },
    data: {
      mustChangePassword: false,
      passwordHash: hashPassword(newPassword),
    },
  });

  if (result.count === 0) {
    return Response.json({ error: "Het wachtwoord is intussen gewijzigd" }, { status: 409 });
  }

  return Response.json({ ok: true });
}
