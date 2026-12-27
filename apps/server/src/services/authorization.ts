import { and, eq } from "drizzle-orm";
import { db } from "@relcast/database";
import { memberships, roleGrants, roles } from "@relcast/database/schema";

export async function getOrganizationAccess(userId: string, organizationId: string) {
  const [membership] = await db.select().from(memberships).where(and(
    eq(memberships.organizationId, organizationId),
    eq(memberships.userId, userId),
    eq(memberships.status, "active")
  )).limit(1);

  if (!membership) return null;

  const grants = await db.select({
    permissions: roles.permissions,
    scopeType: roleGrants.scopeType,
    scopeId: roleGrants.scopeId
  }).from(roleGrants)
    .innerJoin(roles, eq(roleGrants.roleId, roles.id))
    .where(and(
      eq(roleGrants.organizationId, organizationId),
      eq(roleGrants.userId, userId)
    ));

  const permissions = new Set<string>();
  for (const grant of grants) {
    if (grant.scopeType !== "organization" || (grant.scopeId && grant.scopeId !== organizationId)) continue;
    for (const permission of grant.permissions) permissions.add(permission);
  }

  return { membership, permissions };
}

export async function requireOrganizationAccess(
  userId: string,
  organizationId: string,
  permission?: string
) {
  const access = await getOrganizationAccess(userId, organizationId);
  if (!access) return { ok: false as const, status: 403, error: "You are not an active member of this organization." };
  if (permission && !access.permissions.has("*") && !access.permissions.has(permission)) {
    return { ok: false as const, status: 403, error: "You do not have permission to perform this action." };
  }
  return { ok: true as const, ...access };
}
