import http from 'http';
import express from 'express';
import cors from 'cors';
import { spotsRouter } from './routes/spots.js';
import { competitionsRouter } from './routes/competitions.js';
import { presenceRouter } from './routes/presence.js';
import { weatherRouter } from './routes/weather.js';
import { dashboardRouter } from './routes/dashboard.js';
import { chatRouter } from './routes/chat.js';
import { scrapeRouter } from './routes/scrape.js';
import { setupSocket } from './socket.js';

const app = express();
const PORT = process.env.PORT || 3001;
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok' }));

app.use('/spots', spotsRouter);
app.use('/competitions', competitionsRouter);
app.use('/presence', presenceRouter);
app.use('/weather', weatherRouter);
app.use('/dashboard', dashboardRouter);
app.use('/chat', chatRouter);
app.use('/scrape', scrapeRouter);

setupSocket(server);

server.listen(PORT, () => {
  console.log(`Pancing2U API running on http://localhost:${PORT}`);
});
