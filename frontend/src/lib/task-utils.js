export const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];
export const PRIORITY_OPTIONS = ["Low", "Medium", "High"];

export function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function createTaskDraft() {
  return {
    title: "",
    description: "",
    status: "Pending",
    priority: "Medium",
    dueDate: getTodayDateString(),
  };
}

export function normalizeTaskForForm(task) {
  if (!task) {
    return createTaskDraft();
  }

  return {
    title: task.title || "",
    description: task.description || "",
    status: task.status || "Pending",
    priority: task.priority || "Medium",
    dueDate: task.dueDate || getTodayDateString(),
  };
}

export function validateTaskForm(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const dueDate = values.dueDate;

  if (!title) {
    errors.title = "Title is required.";
  } else if (title.length < 3) {
    errors.title = "Title must be at least 3 characters long.";
  } else if (title.length > 150) {
    errors.title = "Title must not exceed 150 characters.";
  }

  if (!description) {
    errors.description = "Description is required.";
  }

  if (!STATUS_OPTIONS.includes(values.status)) {
    errors.status = "Select a valid status.";
  }

  if (!PRIORITY_OPTIONS.includes(values.priority)) {
    errors.priority = "Select a valid priority.";
  }

  if (!dueDate) {
    errors.dueDate = "Due date is required.";
  } else if (dueDate < getTodayDateString()) {
    errors.dueDate = "Due date cannot be in the past.";
  }

  return errors;
}

export function mapFieldErrors(details = []) {
  return details.reduce((accumulator, item) => {
    if (item?.field) {
      accumulator[item.field] = item.message;
    }

    return accumulator;
  }, {});
}

export function formatTaskDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTimestamp(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
