import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { publishInstagramPost } from './instagram';

dotenv.config();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.post('/api/instagram/posts', async (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const result = await publishInstagramPost(payload as any);
    res.json({ success: true, result });
  } catch (err: any) {
    console.error('error publishing post', err?.message ?? err);
    res.status(500).json({ success: false, error: err?.message ?? String(err) });
  }
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
