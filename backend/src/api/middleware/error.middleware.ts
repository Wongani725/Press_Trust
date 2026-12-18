import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  if (err instanceof ZodError) {
    res.status(422).json({
      status: 'error',
      data: {
        details: err.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      },
      message: 'Request validation failed',
    });
    return;
  }

  if (err instanceof SyntaxError && (err as any).status === 400) {
    res.status(400).json({ status: 'error', data: null, message: 'Malformed JSON in request body' });
    return;
  }

  const anyErr = err as any;

  if (typeof anyErr?.statusCode === 'number') {
    res.status(anyErr.statusCode).json({
      status: 'error',
      data: anyErr.data ?? null,
      message: anyErr.message || 'Request failed',
    });
    return;
  }

  const prismaCode: string | undefined = anyErr?.code;
  if (typeof prismaCode === 'string' && prismaCode.startsWith('P')) {
    if (prismaCode === 'P2002') {
      res.status(409).json({ status: 'error', data: null, message: 'A record with these unique details already exists' });
      return;
    }
    if (prismaCode === 'P2025') {
      res.status(404).json({ status: 'error', data: null, message: anyErr.meta?.cause || 'Record not found' });
      return;
    }
    if (prismaCode === 'P2003' || prismaCode === 'P2014') {
      res.status(409).json({ status: 'error', data: null, message: 'Related record does not exist or is still referenced' });
      return;
    }
    if (prismaCode === 'P2023' || prismaCode === 'P2000' || prismaCode === 'P2005' || prismaCode === 'P2006') {
      res.status(400).json({ status: 'error', data: null, message: 'Invalid input value' });
      return;
    }
  }

  res.status(500).json({
    status: 'error',
    data: null,
    message: 'An unexpected error occurred',
  });
}
