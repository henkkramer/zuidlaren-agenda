export type AuditActionCoverage = {
  action: string;
  source: string;
  purpose: string;
};

export const sensitiveAuditActions: AuditActionCoverage[] = [
  {
    action: "operator.admin.ensure",
    source: "scripts/ensure-admin.ts",
    purpose: "First admin creation or promotion.",
  },
  {
    action: "operator.admin.password.reset",
    source: "scripts/reset-master-admin.mjs",
    purpose: "An operator resets the configured master admin password.",
  },
  {
    action: "business.member.upsert",
    source: "app/api/businesses/[businessId]/members/route.ts",
    purpose: "Business owner adds or reactivates a member.",
  },
  {
    action: "business.member.update",
    source: "app/api/businesses/[businessId]/members/[memberId]/route.ts",
    purpose: "Business owner changes member role or permissions.",
  },
  {
    action: "business.member.deactivate",
    source: "app/api/businesses/[businessId]/members/[memberId]/route.ts",
    purpose: "Business owner removes member access.",
  },
  {
    action: "business.activity.create",
    source: "app/api/businesses/[businessId]/activities/route.ts",
    purpose: "Business user creates a draft activity.",
  },
  {
    action: "business.activity.update",
    source: "app/api/businesses/[businessId]/activities/[activityId]/route.ts",
    purpose: "Business user edits an activity.",
  },
  {
    action: "business.activity.publish",
    source: "app/api/businesses/[businessId]/activities/[activityId]/publish/route.ts",
    purpose: "Business user publishes an activity.",
  },
  {
    action: "business.activity.unpublish",
    source: "app/api/businesses/[businessId]/activities/[activityId]/unpublish/route.ts",
    purpose: "Business user unpublishes an activity.",
  },
  {
    action: "notification_campaign.request",
    source: "lib/notification-audit.ts",
    purpose: "Business user requests a notification campaign.",
  },
  {
    action: "notification_campaign.approve",
    source: "app/api/admin/notification-campaigns/[campaignId]/approve/route.ts",
    purpose: "Admin approves and sends a notification campaign.",
  },
  {
    action: "payment.webhook.receive",
    source: "app/api/webhooks/mollie/route.ts",
    purpose: "Mollie webhook receipt, duplicate, and rejection handling.",
  },
  {
    action: "admin.business.status.update",
    source: "app/api/admin/businesses/[businessId]/route.ts",
    purpose: "Admin approves, suspends, or resets a business.",
  },
  {
    action: "admin.activity.status.update",
    source: "app/api/admin/activities/[activityId]/route.ts",
    purpose: "Admin moderates an activity status.",
  },
  {
    action: "admin.activity_scan.run",
    source: "app/api/admin/activity-scanner/scan-runs/route.ts",
    purpose: "Admin starts an AI-assisted public source scan.",
  },
  {
    action: "admin.activity_scan_source.create",
    source: "app/api/admin/activity-scanner/sources/route.ts",
    purpose: "Admin adds an approved public source for activity scanning.",
  },
  {
    action: "admin.activity_scan_source.update",
    source: "app/api/admin/activity-scanner/sources/[sourceId]/route.ts",
    purpose: "Admin enables, disables, or updates an approved public scan source.",
  },
  {
    action: "admin.activity_scan_prompt.update",
    source: "app/api/admin/activity-scanner/prompt/route.ts",
    purpose: "Admin changes the prompt used for AI-assisted activity extraction.",
  },
  {
    action: "admin.activity_scan_candidate.approve",
    source: "lib/ai-activity-scanner-review.ts",
    purpose: "Admin approves a scan candidate and publishes an activity card.",
  },
  {
    action: "admin.activity_scan_candidate.reject",
    source: "lib/ai-activity-scanner-review.ts",
    purpose: "Admin rejects a scan candidate while retaining it for duplicate prevention and review history.",
  },
  {
    action: "admin.user.update",
    source: "app/api/admin/users/[userId]/route.ts",
    purpose: "Admin disables users or changes admin rights.",
  },
  {
    action: "admin.user.create",
    source: "app/api/admin/users/route.ts",
    purpose: "Admin adds a user with a temporary password.",
  },
  {
    action: "admin.user.password.reset",
    source: "app/api/admin/users/[userId]/password/route.ts",
    purpose: "Admin sets a temporary password for an existing user.",
  },
  {
    action: "admin.report.update",
    source: "app/api/admin/reports/[reportId]/route.ts",
    purpose: "Admin reviews or dismisses a report.",
  },
  {
    action: "admin.category.create",
    source: "app/api/admin/categories/route.ts",
    purpose: "Admin creates an activity category.",
  },
  {
    action: "admin.category.update",
    source: "app/api/admin/categories/[categoryId]/route.ts",
    purpose: "Admin updates an activity category.",
  },
  {
    action: "admin.feature_flag.update",
    source: "app/api/admin/feature-flags/route.ts",
    purpose: "Admin changes feature availability.",
  },
];
