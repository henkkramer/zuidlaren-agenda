import "server-only";

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { pageResult } from "@/lib/public-activity-pagination";

export const adminUserSelect = {
  id: true,
  email: true,
  displayName: true,
  credentialLogin: true,
  isAdmin: true,
  disabledAt: true,
} satisfies Prisma.UserSelect;

export async function getAdminUsers(query: string, cursor: string | undefined, limit: number) {
  const rows = await prisma.user.findMany({
    where: query ? {
      OR: [
        { email: { contains: query, mode: "insensitive" } },
        { displayName: { contains: query, mode: "insensitive" } },
        { credentialLogin: { contains: query, mode: "insensitive" } },
      ],
    } : undefined,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      ...adminUserSelect,
      createdAt: true,
      _count: { select: { attendances: true, businessMemberships: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });
  return pageResult(rows, limit);
}

export function adminUserWriteConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
