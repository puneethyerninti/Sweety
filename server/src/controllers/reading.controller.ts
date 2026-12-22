import type { NextFunction, Request, Response } from 'express';
import {
  createReading,
  deleteReading,
  listReadings,
  updateReading,
} from '../services/reading.service.js';
import type {
  CreateReadingInput,
  ReadingsQuery,
  UpdateReadingInput,
} from '../validation/reading.schema.js';

export async function getReadings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ReadingsQuery;
    const readings = await listReadings(req.user!.id, query);
    res.status(200).json({ readings });
  } catch (err) {
    next(err);
  }
}

export async function postReading(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = req.body as CreateReadingInput;
    const reading = await createReading(req.user!.id, input);
    res.status(201).json({ reading });
  } catch (err) {
    next(err);
  }
}

export async function patchReading(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = req.body as UpdateReadingInput;
    const reading = await updateReading(req.user!.id, req.params.id, input);
    res.status(200).json({ reading });
  } catch (err) {
    next(err);
  }
}

export async function removeReading(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await deleteReading(req.user!.id, req.params.id);
    res.status(200).json({ message: 'Reading deleted.' });
  } catch (err) {
    next(err);
  }
}
