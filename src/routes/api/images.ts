import { Router, Request, Response } from 'express';
import { processImage } from '../../utilities/imageProcessor';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  const { filename, width, height } = req.query;

  if (!filename) {
    res.status(400).json({ error: 'Missing required parameter: filename' });
    return;
  }

  if (!width) {
    res.status(400).json({ error: 'Missing required parameter: width' });
    return;
  }

  if (!height) {
    res.status(400).json({ error: 'Missing required parameter: height' });
    return;
  }

  const parsedWidth = parseInt(width as string, 10);
  const parsedHeight = parseInt(height as string, 10);

  if (isNaN(parsedWidth) || parsedWidth <= 0) {
    res.status(400).json({ error: 'Width must be a positive integer' });
    return;
  }

  if (isNaN(parsedHeight) || parsedHeight <= 0) {
    res.status(400).json({ error: 'Height must be a positive integer' });
    return;
  }

  try {
    const result = await processImage({
      filename: filename as string,
      width: parsedWidth,
      height: parsedHeight,
    });

    console.log(
      `Image ${filename} at ${parsedWidth}x${parsedHeight} - ${result.fromCache ? 'served from cache' : 'processed and cached'}`,
    );

    res.status(200).sendFile(result.outputPath);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith('Image not found')) {
        res.status(404).json({ error: error.message });
      } else {
        res.status(400).json({ error: error.message });
      }
    } else {
      res.status(500).json({ error: 'An unexpected error occurred' });
    }
  }
});

export default router;
