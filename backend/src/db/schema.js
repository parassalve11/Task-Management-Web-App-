const { sql } = require("drizzle-orm");
const { check, date, pgTable, serial, text, timestamp, varchar } = require("drizzle-orm/pg-core");

const { TASK_PRIORITIES, TASK_STATUSES } = require("../lib/constants");

const tasks = pgTable(
  "tasks",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 150 }).notNull(),
    description: text("description").notNull(),
    status: varchar("status", { length: 20 }).notNull().default("Pending"),
    priority: varchar("priority", { length: 20 }).notNull().default("Medium"),
    dueDate: date("due_date", { mode: "string" }).notNull(),
    createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().notNull(),
  },
  (table) => [
    check(
      "tasks_status_check",
      sql`${table.status} in (${sql.raw(
        TASK_STATUSES.map((value) => `'${value.replace(/'/g, "''")}'`).join(", ")
      )})`
    ),
    check(
      "tasks_priority_check",
      sql`${table.priority} in (${sql.raw(
        TASK_PRIORITIES.map((value) => `'${value.replace(/'/g, "''")}'`).join(", ")
      )})`
    ),
  ]
);

module.exports = {
  tasks,
};
