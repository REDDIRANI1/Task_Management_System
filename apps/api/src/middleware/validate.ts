import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

export function validate(schema: ZodSchema, source: "body" | "query" = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = schema.parse(req[source]);
      if (source === "query") {
        Object.defineProperty(req, "query", {
          value: data,
          writable: true,
          configurable: true,
        });
      } else {
        req[source] = data;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: error.issues[0].message });
        return;
      }
      next(error);
    }
  };
}
