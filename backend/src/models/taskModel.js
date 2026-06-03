const { and, desc, eq, ilike, inArray, sql } = require("drizzle-orm");

const { tasks } = require("../db/schema");
const { db } = require("../lib/db");

function buildTaskFilters({ priority, search, status }) {
  const filters = [];

  if (status) {
    filters.push(eq(tasks.status, status));
  }

  if (priority) {
    filters.push(eq(tasks.priority, priority));
  }

  if (search) {
    filters.push(ilike(tasks.title, `%${search}%`));
  }

  return filters;
}

async function listTasks({ limit, page, priority, search, status }) {
  const filters = buildTaskFilters({ priority, search, status });
  const whereClause = filters.length > 0 ? and(...filters) : null;
  const offset = (page - 1) * limit;

  let rowsQuery = db.select().from(tasks);
  let countQuery = db.select({ count: sql`count(*)::int` }).from(tasks);

  if (whereClause) {
    rowsQuery = rowsQuery.where(whereClause);
    countQuery = countQuery.where(whereClause);
  }

  const [rows, countResult] = await Promise.all([
    rowsQuery.orderBy(desc(tasks.createdAt)).limit(limit).offset(offset),
    countQuery,
  ]);

  const totalItems = Number(countResult[0]?.count || 0);
  const totalPages = totalItems === 0 ? 1 : Math.ceil(totalItems / limit);

  return {
    rows,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
    },
  };
}

async function listTasksForExport({ priority, search, status }) {
  const filters = buildTaskFilters({ priority, search, status });
  const whereClause = filters.length > 0 ? and(...filters) : null;

  let query = db.select().from(tasks);

  if (whereClause) {
    query = query.where(whereClause);
  }

  return query.orderBy(desc(tasks.createdAt));
}

async function getTaskById(id) {
  const rows = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
  return rows[0] || null;
}

async function createTask(payload) {
  const rows = await db.insert(tasks).values(payload).returning();
  return rows[0];
}

async function updateTask(id, payload) {
  const rows = await db
    .update(tasks)
    .set({
      ...payload,
      updatedAt: sql`now()`,
    })
    .where(eq(tasks.id, id))
    .returning();

  return rows[0] || null;
}

async function deleteTask(id) {
  const rows = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
  return rows[0] || null;
}

async function deleteTasksInBulk(ids) {
  return db.delete(tasks).where(inArray(tasks.id, ids)).returning({ id: tasks.id });
}

async function getTaskStats() {
  const rows = await db
    .select({
      totalTasks: sql`count(*)::int`,
      pendingTasks: sql`count(*) filter (where ${tasks.status} = 'Pending')::int`,
      inProgressTasks: sql`count(*) filter (where ${tasks.status} = 'In Progress')::int`,
      completedTasks: sql`count(*) filter (where ${tasks.status} = 'Completed')::int`,
      highPriorityTasks: sql`count(*) filter (where ${tasks.priority} = 'High')::int`,
    })
    .from(tasks);

  return {
    totalTasks: Number(rows[0]?.totalTasks || 0),
    pendingTasks: Number(rows[0]?.pendingTasks || 0),
    inProgressTasks: Number(rows[0]?.inProgressTasks || 0),
    completedTasks: Number(rows[0]?.completedTasks || 0),
    highPriorityTasks: Number(rows[0]?.highPriorityTasks || 0),
  };
}

module.exports = {
  listTasks,
  listTasksForExport,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  deleteTasksInBulk,
  getTaskStats,
};
