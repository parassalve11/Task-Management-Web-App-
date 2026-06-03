const { sendSuccessResponse } = require("../lib/apiResponse");
const { buildTasksCsv } = require("../lib/csv");
const { AppError } = require("../lib/errors");
const taskModel = require("../models/taskModel");

async function getTasks(request, response) {
  const result = await taskModel.listTasks(request.query);

  sendSuccessResponse(response, {
    message: "Tasks fetched successfully.",
    data: {
      tasks: result.rows,
    },
    meta: {
      pagination: result.pagination,
      filters: {
        status: request.query.status || null,
        priority: request.query.priority || null,
        search: request.query.search || "",
      },
    },
  });
}

async function getTask(request, response) {
  const task = await taskModel.getTaskById(request.params.id);

  if (!task) {
    throw new AppError(404, "Task not found.");
  }

  sendSuccessResponse(response, {
    message: "Task fetched successfully.",
    data: task,
  });
}

async function createTask(request, response) {
  const task = await taskModel.createTask(request.body);

  sendSuccessResponse(response, {
    statusCode: 201,
    message: "Task created successfully.",
    data: task,
  });
}

async function updateTask(request, response) {
  const task = await taskModel.updateTask(request.params.id, request.body);

  if (!task) {
    throw new AppError(404, "Task not found.");
  }

  sendSuccessResponse(response, {
    message: "Task updated successfully.",
    data: task,
  });
}

async function deleteTask(request, response) {
  const deletedTask = await taskModel.deleteTask(request.params.id);

  if (!deletedTask) {
    throw new AppError(404, "Task not found.");
  }

  sendSuccessResponse(response, {
    message: "Task deleted successfully.",
    data: deletedTask,
  });
}

async function bulkDeleteTasks(request, response) {
  const deletedRows = await taskModel.deleteTasksInBulk(request.body.ids);

  if (deletedRows.length === 0) {
    throw new AppError(404, "No matching tasks were found for bulk delete.");
  }

  sendSuccessResponse(response, {
    message: `${deletedRows.length} task(s) deleted successfully.`,
    data: {
      deletedIds: deletedRows.map((row) => row.id),
    },
  });
}

async function getDashboardStats(_request, response) {
  const stats = await taskModel.getTaskStats();

  sendSuccessResponse(response, {
    message: "Dashboard stats fetched successfully.",
    data: stats,
  });
}

async function exportTasksCsv(request, response) {
  const rows = await taskModel.listTasksForExport(request.query);
  const csv = buildTasksCsv(rows);

  response.setHeader("Content-Type", "text/csv; charset=utf-8");
  response.setHeader("Content-Disposition", 'attachment; filename="tasks-export.csv"');
  response.status(200).send(csv);
}

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  bulkDeleteTasks,
  getDashboardStats,
  exportTasksCsv,
};
