const express = require("express");

const taskController = require("../controllers/taskController");
const { asyncHandler } = require("../lib/errors");
const { validate } = require("../middlewares/validate");
const {
  bulkDeleteSchema,
  taskIdParamSchema,
  taskListQuerySchema,
  taskMutationSchema,
} = require("../validators/taskValidators");

const router = express.Router();

router.get("/", validate(taskListQuerySchema, "query"), asyncHandler(taskController.getTasks));
router.get("/stats", asyncHandler(taskController.getDashboardStats));
router.get("/export/csv", validate(taskListQuerySchema, "query"), asyncHandler(taskController.exportTasksCsv));
router.delete(
  "/bulk-delete",
  validate(bulkDeleteSchema, "body"),
  asyncHandler(taskController.bulkDeleteTasks)
);
router.get("/:id", validate(taskIdParamSchema, "params"), asyncHandler(taskController.getTask));
router.post("/", validate(taskMutationSchema, "body"), asyncHandler(taskController.createTask));
router.put(
  "/:id",
  validate(taskIdParamSchema, "params"),
  validate(taskMutationSchema, "body"),
  asyncHandler(taskController.updateTask)
);
router.delete("/:id", validate(taskIdParamSchema, "params"), asyncHandler(taskController.deleteTask));

module.exports = router;
