import type { NextFunction, Request, Response } from 'express';
import { generateReports } from '../services/report.service.js';

export async function getReports(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { date } = req.query as { date: string };
    const report = await generateReports(req.user!.id, date);
    res.status(200).json(report);
  } catch (err) {
    next(err);
  }
}
