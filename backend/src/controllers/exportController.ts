import { Request, Response } from 'express';
import { exportService, ExportFormat } from '../services/exportService';

export const exportController = {
  /** POST /export — stream the job's teams in the requested format. */
  async export(req: Request, res: Response) {
    const { jobId, format, limit } = req.body as {
      jobId: string;
      format: ExportFormat;
      limit?: number;
    };

    res.setHeader('Content-Type', exportService.contentType(format));
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${exportService.filename(format, jobId)}"`,
    );

    await exportService.streamExport(jobId, format, limit, res);
    // Streaming exporters call res.end() via the piped document / final write.
    if (!res.writableEnded) res.end();
  },
};
