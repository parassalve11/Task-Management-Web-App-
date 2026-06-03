const { TASK_PRIORITIES, TASK_STATUSES } = require("./constants");

const COLUMN_FIELD_MAP = {
  title: "title",
  description: "description",
  status: "status",
  priority: "priority",
  due_date: "dueDate",
  created_at: "createdAt",
  updated_at: "updatedAt",
};

const COLUMN_LABEL_MAP = {
  title: "Title",
  description: "Description",
  status: "Status",
  priority: "Priority",
  due_date: "Due date",
  created_at: "Created at",
  updated_at: "Updated at",
};

function getFieldName(columnName) {
  return COLUMN_FIELD_MAP[columnName] || columnName || "database";
}

function getFieldLabel(columnName) {
  return COLUMN_LABEL_MAP[columnName] || columnName || "Field";
}

function findDatabaseCause(error) {
  const visited = new Set();
  let current = error;

  while (current && typeof current === "object" && !visited.has(current)) {
    if (
      typeof current.code === "string" ||
      typeof current.severity === "string" ||
      typeof current.constraint === "string" ||
      typeof current.table === "string"
    ) {
      return current;
    }

    visited.add(current);
    current = current.cause || current.sourceError || null;
  }

  return null;
}

function buildConstraintError(constraintName) {
  if (constraintName === "tasks_status_check") {
    return {
      statusCode: 400,
      message: "Task validation failed.",
      errors: [
        {
          field: "status",
          message: `Status must be one of: ${TASK_STATUSES.join(", ")}.`,
        },
      ],
    };
  }

  if (constraintName === "tasks_priority_check") {
    return {
      statusCode: 400,
      message: "Task validation failed.",
      errors: [
        {
          field: "priority",
          message: `Priority must be one of: ${TASK_PRIORITIES.join(", ")}.`,
        },
      ],
    };
  }

  return {
    statusCode: 400,
    message: "Database constraint validation failed.",
  };
}

function normalizeDatabaseError(error) {
  const cause = findDatabaseCause(error);

  if (!cause) {
    return null;
  }

  switch (cause.code) {
    case "42P01":
      return {
        statusCode: 500,
        message:
          "Database table `tasks` was not found. Run the SQL schema or `npm run db:push` before using the API.",
      };

    case "42703":
      return {
        statusCode: 500,
        message:
          "Database schema is out of sync with the backend. Re-run the schema setup with `npm run db:push`.",
      };

    case "23502": {
      const field = getFieldName(cause.column);
      const label = getFieldLabel(cause.column);

      return {
        statusCode: 400,
        message: "A required database field is missing.",
        errors: [
          {
            field,
            message: `${label} is required.`,
          },
        ],
      };
    }

    case "23514":
      return buildConstraintError(cause.constraint);

    case "22007":
      return {
        statusCode: 400,
        message: "Invalid date value received.",
        errors: [
          {
            field: "dueDate",
            message: "Due date must be a valid date.",
          },
        ],
      };

    case "22P02":
      return {
        statusCode: 400,
        message: "Invalid input value received by the database.",
      };

    case "23505":
      return {
        statusCode: 409,
        message: "A duplicate database record was detected.",
      };

    default:
      return {
        statusCode: 500,
        message:
          cause.detail ||
          cause.message ||
          "Database request failed. Check your PostgreSQL schema and connection.",
      };
  }
}

module.exports = {
  normalizeDatabaseError,
};
