import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import ApiError from '../utils/ApiError.js';

const validate = (schema: z.Schema<any>) => (req: Request, res: Response, next: NextFunction) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const errorMessage = error.issues.map((issue) => issue.message).join(', ');
      return next(new ApiError(400, errorMessage));
    }
    next(error);
  }
};

export default validate;
