import { PORTAL_SECTIONS, findItem, findSection, itemHref } from "./portal";

/**
 * Structural metadata only (section/item names from the portal navigation).
 * NO demo records: mentor, queries, events, leave and generic section rows
 * are empty until parsed live from students.cuchd.in after real login.
 * Query category/type lists are form labels, replaced by the portal's own
 * dropdown options when StudentHome.aspx is parsed (lib/upstream-real.ts).
 */
export const mentor = { eCode: "", name: "", designation: "", contactNo: "", email: "", department: "", cabin: "", officeHours: "" };
export type Query = { queryNo: string; date: string; category: string; type: string; subject: string; status: string; forwardTo: string };
export const queryHistory: Query[] = [];
export const queryCategories = ["Academics", "Accounts", "Administration", "Examination", "Hostel", "Library", "Placement", "Transport", "Other"];
export const queryTypes = ["General", "Attendance", "Fee Receipt", "Document Request", "Complaint", "Feedback", "Other"];
export const upcomingEvents: { title: string; date: string; venue: string; tag: string }[] = [];
export const leaveHistory: { id: string; from: string; to: string; type: string; reason: string; status: string }[] = [];

export function getPortalHome() {
  return { mentor, queries: queryHistory, queryCategories, queryTypes, events: upcomingEvents };
}

function itemKind(title: string): "form" | "resources" | "table" | "info" {
  const t = title.toLowerCase();
  if (/(apply|request|registration|feedback|complaint|suggestion|consent|book appointment|schedule|loan|noc|clinic)/.test(t) && !/status|history|cancellation/.test(t)) return "form";
  if (/(e books|e journals|e magazines|e newspapers|question papers|book search|resource)/.test(t)) return "resources";
  if (/(status|history|details|attendance|result|issued|appointments|activities|overview|home|profile|policy|mock test|career|coordinator|test|internships|placement|research)/.test(t)) return "table";
  return "info";
}

export function getPortalSection(slug: string) {
  const sec = findSection(slug);
  if (!sec) return null;
  return {
    slug: sec.slug, title: sec.title, description: sec.desc,
    items: sec.items.map(it => ({ slug: it.slug, title: it.title, group: it.group || null, description: it.desc, href: itemHref(sec.slug, it), api: `/api/portal/${sec.slug}/${it.slug}` })),
  };
}

export function getPortalItem(sectionSlug: string, itemSlug: string) {
  const found = findItem(sectionSlug, itemSlug);
  if (!found) return null;
  const { section: sec, item: it } = found;
  const kind = itemKind(it.title);
  const base = { section: sec.title, sectionSlug: sec.slug, slug: it.slug, title: it.title, description: it.desc, kind };
  if (kind === "resources" || kind === "table") {
    return { ...base, columns: [] as string[], rows: [] as string[][],
      note: "No records loaded. Sign in with your CU account — live records are parsed from students.cuchd.in; nothing is fabricated here." };
  }
  if (kind === "form") {
    return { ...base, fields: [
      { name: "subject", label: "Subject", type: "text", required: true },
      { name: "category", label: "Category", type: "select", options: queryCategories },
      { name: "description", label: "Description", type: "textarea", required: true },
    ], submitLabel: "Save draft", note: "Draft only — submission to students.cuchd.in is not enabled for this section yet." };
  }
  return { ...base, body: `${it.desc} Sign in with your CU account to load this section live from students.cuchd.in.` };
}

export function getPortalIndex() {
  return { sections: PORTAL_SECTIONS.map(s => getPortalSection(s.slug)) };
}
