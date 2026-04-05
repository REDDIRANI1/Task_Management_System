import { PrismaClient } from "@prisma/client";
import { AppError } from "./auth.service.js";
import { PaginatedResponse } from "../types.js";

const prisma = new PrismaClient();

interface ListParams {
  userId: string;
  page: number;
  limit: number;
  status?: string;
  search?: string;
}

export async function list(params: ListParams): Promise<PaginatedResponse<any>> {
  const { userId, page, limit, status, search } = params;

  const where: any = { userId };
  if (status) where.status = status;
  if (search) where.title = { contains: search };

  const [items, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getById(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return task;
}

export async function create(userId: string, data: { title: string; description?: string }) {
  return prisma.task.create({
    data: {
      userId,
      title: data.title,
      description: data.description,
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function update(
  taskId: string,
  userId: string,
  data: { title?: string; description?: string | null; status?: string }
) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return prisma.task.update({
    where: { id: taskId },
    data,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function remove(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  await prisma.task.delete({ where: { id: taskId } });
}

export async function toggle(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  const newStatus = task.status === "PENDING" ? "COMPLETED" : "PENDING";

  return prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}
