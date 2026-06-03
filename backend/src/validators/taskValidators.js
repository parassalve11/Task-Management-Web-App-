const { z } = require("zod");

const { TASK_PRIORITIES, TASK_STATUSES } = require("../lib/constants");

function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function getToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function optionalTrimmedString(maxLength) {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return value;
      }

      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z.string().max(maxLength, `Search must not exceed ${maxLength} characters.`).optional()
  );
}

function optionalEnum(values, label) {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") {
        return value;
      }

      const trimmed = value.trim();
      return trimmed === "" ? undefined : trimmed;
    },
    z
      .string()
      .refine((item) => values.includes(item), `${label} must be one of: ${values.join(", ")}.`)
      .optional()
  );
}

const titleSchema = z
  .string({ error: "Title is required." })
  .trim()
  .min(3, "Title must be at least 3 characters long.")
  .max(150, "Title must not exceed 150 characters.");

const descriptionSchema = z
  .string({ error: "Description is required." })
  .trim()
  .min(1, "Description is required.");

const statusSchema = z
  .string({ error: "Status is required." })
  .trim()
  .refine((value) => TASK_STATUSES.includes(value), `Status must be one of: ${TASK_STATUSES.join(", ")}.`);

const prioritySchema = z
  .string({ error: "Priority is required." })
  .trim()
  .refine(
    (value) => TASK_PRIORITIES.includes(value),
    `Priority must be one of: ${TASK_PRIORITIES.join(", ")}.`
  );

const dueDateSchema = z
  .string({ error: "Due date is required." })
  .trim()
  .refine((value) => Boolean(parseDateOnly(value)), "Due date must be a valid date.")
  .refine((value) => parseDateOnly(value) >= getToday(), "Due date cannot be in the past.");

const taskMutationSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  status: statusSchema,
  priority: prioritySchema,
  dueDate: dueDateSchema,
});

const taskListQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be at least 1.").default(1),
  limit: z
    .coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1.")
    .max(20, "Limit must not exceed 20.")
    .default(8),
  status: optionalEnum(TASK_STATUSES, "Status"),
  priority: optionalEnum(TASK_PRIORITIES, "Priority"),
  search: optionalTrimmedString(150),
});

const taskIdParamSchema = z.object({
  id: z.coerce.number().int().positive("Task id must be a positive number."),
});

const bulkDeleteSchema = z.object({
  ids: z
    .array(z.coerce.number().int().positive("Each task id must be a positive number."))
    .min(1, "Select at least one task to delete.")
    .max(100, "You can bulk delete up to 100 tasks at a time."),
});

module.exports = {
  taskMutationSchema,
  taskListQuerySchema,
  taskIdParamSchema,
  bulkDeleteSchema,
};
