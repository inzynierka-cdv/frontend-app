import { z } from "zod";

export const limitSchema = z.discriminatedUnion("unit", [
  z.object({ unit: z.literal("chars"), max: z.number().int().positive() }),
  z.object({
    unit: z.literal("words"),
    min: z.number().int().positive().optional(),
    max: z.number().int().positive(),
  }),
]);

export const prefillSourceSchema = z.enum([
  "company.name",
  "company.nip",
  "company.regon",
  "company.krs",
  "company.legalForm",
  "company.address",
  "company.voivodeship",
  "company.pkdMain",
  "company.startedOn",
  "company.size",
  "account.email",
  "preferences.projectDescription",
  "preferences.projectVoivodeship",
  "preferences.plannedStartDate",
  "preferences.amountMaxPln",
  "preferences.ownContributionPercent",
  "preferences.vatRecoverable",
]);

export const fieldTypeSchema = z.enum(["text", "textarea", "number", "date", "select", "yesno", "document"]);

export const fieldSchema = z.object({
  id: z.string().regex(/^[a-z][a-zA-Z0-9]*$/),
  type: fieldTypeSchema,
  label: z.string().min(1),
  help: z.string().optional(),
  required: z.boolean(),
  limit: limitSchema.optional(),
  unit: z.string().optional(),
  options: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
  prefill: prefillSourceSchema.optional(),
  criterion: z.string().optional(),
  attachment: z.string().optional(),
  pages: z.number().positive().optional(),
});

export const criterionSchema = z.object({
  id: z.string(),
  name: z.string(),
  scoring: z.string(),
  description: z.string(),
  caveat: z.string().optional(),
});

export const attachmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  required: z.boolean(),
  note: z.string().optional(),
  pages: z.number().positive().optional(),
  accept: z.array(z.string().regex(/^\.[a-z0-9]+$/)).min(1).optional(),
  maxSizeMb: z.number().positive().optional(),
});

const guideItems = z.array(z.string().min(1)).optional();

export const stepGuideSchema = z.object({
  intro: z.string().min(1),
  prepare: guideItems,
  reviewers: guideItems,
  tips: guideItems,
});

export const sectionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  intro: z.string().min(1).optional(),
  prepare: guideItems,
  reviewers: guideItems,
  tips: guideItems,
  fields: z.array(fieldSchema).min(1),
});

export const sourceLinkSchema = z.object({ label: z.string(), url: z.url() });

export const applicationDefinitionSchema = z
  .object({
    id: z.string(),
    callNumber: z.string().nullable(),
    title: z.string(),
    institution: z.string(),
    match: z.object({
      callNumbers: z.array(z.string()),
      titleIncludes: z.array(z.string()),
    }),
    submission: z.object({ system: z.string(), url: z.url().nullable() }),
    eligibility: z.object({
      smeOnly: z.boolean(),
      voivodeships: z.array(z.string()).nullable(),
      incentiveEffect: z.boolean(),
      deMinimis: z.boolean(),
      foundedNotAfter: z.string().optional(),
    }),
    criteriaNote: z.string().optional(),
    sources: z.array(sourceLinkSchema),
    summary: stepGuideSchema.optional(),
    submit: stepGuideSchema.optional(),
    sections: z.array(sectionSchema).min(1),
    criteria: z.array(criterionSchema),
    attachments: z.array(attachmentSchema),
  })
  .superRefine((definition, ctx) => {
    const unique = (ids: string[], path: (index: number) => (string | number)[]) => {
      const seen = new Set<string>();
      ids.forEach((id, index) => {
        if (seen.has(id)) ctx.addIssue({ code: "custom", message: `Powtórzone id: ${id}`, path: path(index) });
        seen.add(id);
      });
    };

    unique(definition.sections.map((s) => s.id), (i) => ["sections", i, "id"]);
    unique(definition.criteria.map((c) => c.id), (i) => ["criteria", i, "id"]);
    unique(definition.attachments.map((a) => a.id), (i) => ["attachments", i, "id"]);

    const criteria = new Set(definition.criteria.map((c) => c.id));
    const attachments = new Set(definition.attachments.map((a) => a.id));
    const fieldIds = new Set<string>();

    definition.sections.forEach((section, s) => {
      section.fields.forEach((field, f) => {
        const issue = (key: string, message: string) =>
          ctx.addIssue({ code: "custom", message, path: ["sections", s, "fields", f, key] });

        if (fieldIds.has(field.id)) issue("id", `Powtórzone id pola: ${field.id}`);
        fieldIds.add(field.id);

        if (field.criterion && !criteria.has(field.criterion)) issue("criterion", "Nie ma takiego kryterium");
        if (field.attachment && !attachments.has(field.attachment)) issue("attachment", "Nie ma takiego załącznika");
        if (field.type === "select" && !field.options?.length) issue("options", "Lista wyboru wymaga opcji");
        if (field.type === "document" && !field.attachment) issue("attachment", "Dokument wymaga załącznika");
        if (field.limit && field.type !== "text" && field.type !== "textarea") {
          issue("limit", "Limit tylko dla pól tekstowych");
        }
        if (field.unit && field.type !== "number") issue("unit", "Jednostka tylko dla liczb");
      });
    });
  });

export const draftStatusSchema = z.enum(["in_progress", "ready"]);

export const applicationDraftSchema = z.object({
  version: z.literal(1),
  callId: z.string(),
  definitionId: z.string(),
  call: z.object({
    title: z.string(),
    institution: z.string(),
    deadline: z.string().nullable(),
    url: z.string(),
  }),
  answers: z.record(z.string(), z.string()),
  prefilled: z.record(z.string(), z.object({ source: prefillSourceSchema, value: z.string() })),
  status: draftStatusSchema,
  createdAt: z.iso.datetime(),
  savedAt: z.iso.datetime(),
});

export type Limit = z.infer<typeof limitSchema>;
export type PrefillSource = z.infer<typeof prefillSourceSchema>;
export type FieldType = z.infer<typeof fieldTypeSchema>;
export type ApplicationField = z.infer<typeof fieldSchema>;
export type Criterion = z.infer<typeof criterionSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type StepGuide = z.infer<typeof stepGuideSchema>;
export type ApplicationDefinition = z.infer<typeof applicationDefinitionSchema>;
export type DraftStatus = z.infer<typeof draftStatusSchema>;
export type ApplicationDraft = z.infer<typeof applicationDraftSchema>;
