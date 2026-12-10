import app from './app.js';

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`ITSD 85 CI/CD Lab listening on http://localhost:${port} (version ${process.env.APP_VERSION || 'dev'})`);
});
