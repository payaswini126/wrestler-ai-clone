import app from './app.js';

const port = Number(process.env.PORT ?? 4732);
app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
