"use client";

import { useEffect, useState } from "react";

import { apiRequest } from "@/lib/api";
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  createTaskDraft,
  formatTaskDate,
  getTodayDateString,
  mapFieldErrors,
  normalizeTaskForForm,
  validateTaskForm,
} from "@/lib/task-utils";

import styles from "./task-portal.module.css";

function buildQueryString(values) {
  const params = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== "" && value !== null && typeof value !== "undefined") {
      params.set(key, String(value));
    }
  });

  return params.toString();
}

function ConfirmDialog({ isDeleting, onCancel, onConfirm, taskTitle }) {
  return (
    <div className={styles.dialogBackdrop}>
      <div className={styles.dialog}>
        <h3 className={styles.dialogTitle}>Delete Task</h3>
        <p className={styles.dialogText}>
          Are you sure you want to delete <strong>{taskTitle}</strong>?
        </p>
        <div className={styles.dialogActions}>
          <button className={styles.secondaryButton} onClick={onCancel} type="button">
            Cancel
          </button>
          <button
            className={styles.dangerButton}
            disabled={isDeleting}
            onClick={onConfirm}
            type="button"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TaskPortal() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    page: 1,
    limit: 8,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    totalItems: 0,
    totalPages: 1,
  });
  const [formValues, setFormValues] = useState(createTaskDraft());
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [notice, setNotice] = useState(null);
  const [fetchError, setFetchError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteState, setDeleteState] = useState({
    open: false,
    task: null,
    isDeleting: false,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let ignore = false;

    async function loadTasks() {
      setIsLoading(true);
      setFetchError("");

      try {
        const query = buildQueryString(filters);
        const response = await apiRequest(`/tasks?${query}`, {
          signal: controller.signal,
        });

        if (ignore) {
          return;
        }

        setTasks(response.data.tasks);
        setPagination(response.meta.pagination);
      } catch (error) {
        if (ignore || error.name === "AbortError") {
          return;
        }

        setFetchError(error.message || "Unable to load tasks.");
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [filters, refreshKey]);

  function resetForm() {
    setFormValues(createTaskDraft());
    setFormErrors({});
    setFormError("");
    setEditingTask(null);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormValues((current) => ({
      ...current,
      [name]: value,
    }));

    setFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((current) => ({
      ...current,
      [name]: value,
      page: 1,
    }));
  }

  function startEdit(task) {
    setEditingTask(task);
    setFormValues(normalizeTaskForForm(task));
    setFormErrors({});
    setFormError("");
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDeleteDialog(task) {
    setDeleteState({
      open: true,
      task,
      isDeleting: false,
    });
  }

  function closeDeleteDialog() {
    setDeleteState({
      open: false,
      task: null,
      isDeleting: false,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    const nextErrors = validateTaskForm(formValues);

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        title: formValues.title.trim(),
        description: formValues.description.trim(),
        status: formValues.status,
        priority: formValues.priority,
        dueDate: formValues.dueDate,
      };

      const response = await apiRequest(
        editingTask ? `/tasks/${editingTask.id}` : "/tasks",
        {
          method: editingTask ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setNotice({
        type: "success",
        message: response.message,
      });

      resetForm();

      if (!editingTask) {
        setFilters((current) => ({
          ...current,
          page: 1,
        }));
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (error) {
      setFormError(error.message || "Unable to save task.");
      setFormErrors(mapFieldErrors(error.details));
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteState.task) {
      return;
    }

    setDeleteState((current) => ({
      ...current,
      isDeleting: true,
    }));
    setNotice(null);

    try {
      const response = await apiRequest(`/tasks/${deleteState.task.id}`, {
        method: "DELETE",
      });

      setNotice({
        type: "success",
        message: response.message,
      });

      closeDeleteDialog();

      const shouldMoveBack = tasks.length === 1 && filters.page > 1;

      if (shouldMoveBack) {
        setFilters((current) => ({
          ...current,
          page: current.page - 1,
        }));
      } else {
        setRefreshKey((current) => current + 1);
      }

      if (editingTask?.id === deleteState.task.id) {
        resetForm();
      }
    } catch (error) {
      setNotice({
        type: "error",
        message: error.message || "Unable to delete task.",
      });
      setDeleteState((current) => ({
        ...current,
        isDeleting: false,
      }));
    }
  }

  const showEmptyState = !isLoading && !fetchError && tasks.length === 0;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Team Task Management Portal</h1>
          <p className={styles.subtitle}>
            Manage tasks, update progress, and keep everything organized in one place.
          </p>
        </header>

        <div className={styles.layout}>
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>
                {editingTask ? "Edit Task" : "Create Task"}
              </h2>
              {editingTask ? (
                <button className={styles.textButton} onClick={resetForm} type="button">
                  Cancel Edit
                </button>
              ) : null}
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <label className={styles.field}>
                <span className={styles.label}>Title</span>
                <input
                  className={styles.input}
                  maxLength={150}
                  name="title"
                  onChange={handleFormChange}
                  placeholder="Enter task title"
                  value={formValues.title}
                />
                {formErrors.title ? (
                  <span className={styles.errorText}>{formErrors.title}</span>
                ) : null}
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Description</span>
                <textarea
                  className={styles.textarea}
                  name="description"
                  onChange={handleFormChange}
                  placeholder="Enter task description"
                  rows={4}
                  value={formValues.description}
                />
                {formErrors.description ? (
                  <span className={styles.errorText}>{formErrors.description}</span>
                ) : null}
              </label>

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <span className={styles.label}>Status</span>
                  <select
                    className={styles.select}
                    name="status"
                    onChange={handleFormChange}
                    value={formValues.status}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {formErrors.status ? (
                    <span className={styles.errorText}>{formErrors.status}</span>
                  ) : null}
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Priority</span>
                  <select
                    className={styles.select}
                    name="priority"
                    onChange={handleFormChange}
                    value={formValues.priority}
                  >
                    {PRIORITY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {formErrors.priority ? (
                    <span className={styles.errorText}>{formErrors.priority}</span>
                  ) : null}
                </label>

                <label className={styles.field}>
                  <span className={styles.label}>Due Date</span>
                  <input
                    className={styles.input}
                    min={getTodayDateString()}
                    name="dueDate"
                    onChange={handleFormChange}
                    type="date"
                    value={formValues.dueDate}
                  />
                  {formErrors.dueDate ? (
                    <span className={styles.errorText}>{formErrors.dueDate}</span>
                  ) : null}
                </label>
              </div>

              {formError ? <div className={styles.messageError}>{formError}</div> : null}

              <div className={styles.formActions}>
                <button className={styles.primaryButton} disabled={isSaving} type="submit">
                  {isSaving
                    ? "Saving..."
                    : editingTask
                      ? "Update Task"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </section>

          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Task List</h2>
              <span className={styles.countText}>{pagination.totalItems} task(s)</span>
            </div>

            <div className={styles.filters}>
              <label className={styles.field}>
                <span className={styles.label}>Search by title</span>
                <input
                  className={styles.input}
                  name="search"
                  onChange={handleFilterChange}
                  placeholder="Search task title"
                  value={filters.search}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Status</span>
                <select
                  className={styles.select}
                  name="status"
                  onChange={handleFilterChange}
                  value={filters.status}
                >
                  <option value="">All</option>
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Priority</span>
                <select
                  className={styles.select}
                  name="priority"
                  onChange={handleFilterChange}
                  value={filters.priority}
                >
                  <option value="">All</option>
                  {PRIORITY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {notice ? (
              <div className={notice.type === "error" ? styles.messageError : styles.messageSuccess}>
                {notice.message}
              </div>
            ) : null}

            {fetchError ? (
              <div className={styles.stateBox}>
                <p className={styles.stateTitle}>Failed to load tasks.</p>
                <p className={styles.stateText}>{fetchError}</p>
                <button
                  className={styles.secondaryButton}
                  onClick={() => setRefreshKey((current) => current + 1)}
                  type="button"
                >
                  Retry
                </button>
              </div>
            ) : isLoading ? (
              <div className={styles.stateBox}>
                <p className={styles.stateTitle}>Loading tasks...</p>
              </div>
            ) : showEmptyState ? (
              <div className={styles.stateBox}>
                <p className={styles.stateTitle}>No tasks found.</p>
                <p className={styles.stateText}>
                  Create a task or change the search and filter options.
                </p>
              </div>
            ) : (
              <>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((task) => (
                        <tr
                          className={task.status === "Completed" ? styles.completedRow : ""}
                          key={task.id}
                        >
                          <td>
                            <div className={styles.taskTitleCell}>
                              <span className={styles.taskTitle}>{task.title}</span>
                              {task.status === "Completed" ? (
                                <span className={styles.completedBadge}>Completed</span>
                              ) : null}
                            </div>
                          </td>
                          <td className={styles.descriptionCell}>{task.description}</td>
                          <td>
                            <span className={`${styles.badge} ${styles[`status${task.status.replace(/\s/g, "")}`]}`}>
                              {task.status}
                            </span>
                          </td>
                          <td>
                            <span className={`${styles.badge} ${styles[`priority${task.priority}`]}`}>
                              {task.priority}
                            </span>
                          </td>
                          <td>{formatTaskDate(task.dueDate)}</td>
                          <td>
                            <div className={styles.actions}>
                              <button
                                className={styles.textButton}
                                onClick={() => startEdit(task)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className={styles.deleteTextButton}
                                onClick={() => openDeleteDialog(task)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className={styles.mobileList}>
                  {tasks.map((task) => (
                    <article className={styles.mobileCard} key={task.id}>
                      <div className={styles.mobileCardHeader}>
                        <h3 className={styles.mobileCardTitle}>{task.title}</h3>
                        {task.status === "Completed" ? (
                          <span className={styles.completedBadge}>Completed</span>
                        ) : null}
                      </div>
                      <p className={styles.mobileCardText}>{task.description}</p>
                      <div className={styles.mobileMeta}>
                        <span className={`${styles.badge} ${styles[`status${task.status.replace(/\s/g, "")}`]}`}>
                          {task.status}
                        </span>
                        <span className={`${styles.badge} ${styles[`priority${task.priority}`]}`}>
                          {task.priority}
                        </span>
                        <span className={styles.dateText}>Due: {formatTaskDate(task.dueDate)}</span>
                      </div>
                      <div className={styles.actions}>
                        <button
                          className={styles.textButton}
                          onClick={() => startEdit(task)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className={styles.deleteTextButton}
                          onClick={() => openDeleteDialog(task)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                <div className={styles.pagination}>
                  <button
                    className={styles.secondaryButton}
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: current.page - 1,
                      }))
                    }
                    type="button"
                  >
                    Previous
                  </button>
                  <span className={styles.pageText}>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    className={styles.secondaryButton}
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: current.page + 1,
                      }))
                    }
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {deleteState.open ? (
        <ConfirmDialog
          isDeleting={deleteState.isDeleting}
          onCancel={closeDeleteDialog}
          onConfirm={confirmDelete}
          taskTitle={deleteState.task?.title || "this task"}
        />
      ) : null}
    </main>
  );
}
