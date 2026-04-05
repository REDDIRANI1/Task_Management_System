import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createTaskSchema, updateTaskSchema, taskListQuerySchema } from "../schemas/task.schema.js";
import * as taskService from "../services/task.service.js";
import { AppError } from "../services/auth.service.js";

const router = Router();

function handleError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }
  next(error);
}

router.use(authenticate);

router.get("/", validate(taskListQuerySchema, "query"), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit, status, search } = req.query as any;
    const result = await taskService.list({
      userId: req.userId!,
      page,
      limit,
      status,
      search,
    });
    res.json(result);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.post("/", validate(createTaskSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.create(req.userId!, req.body);
    res.status(201).json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.getById(req.params.id as string, req.userId!);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.patch("/:id", validate(updateTaskSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.update(req.params.id as string, req.userId!, req.body);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    await taskService.remove(req.params.id as string, req.userId!);
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    handleError(error, res, next);
  }
});

router.patch("/:id/toggle", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await taskService.toggle(req.params.id as string, req.userId!);
    res.json(task);
  } catch (error) {
    handleError(error, res, next);
  }
});

export default router;
