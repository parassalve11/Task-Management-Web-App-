function escapeCsvValue(value) {
  if (value === null || typeof value === "undefined") {
    return "";
  }

  const text = String(value).replace(/"/g, '""');

  if (/[",\n]/.test(text)) {
    return `"${text}"`;
  }

  return text;
}

function buildTasksCsv(rows) {
  const headers = ["ID", "Title", "Description", "Status", "Priority", "Due Date", "Created At", "Updated At"];
  const lines = [headers.join(",")];

  rows.forEach((task) => {
    lines.push(
      [
        task.id,
        task.title,
        task.description,
        task.status,
        task.priority,
        task.dueDate,
        task.createdAt,
        task.updatedAt,
      ]
        .map(escapeCsvValue)
        .join(",")
    );
  });

  return lines.join("\n");
}

module.exports = {
  buildTasksCsv,
};
