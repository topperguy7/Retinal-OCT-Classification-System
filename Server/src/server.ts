import app, { loadModel } from './app.js'

const PORT:number = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void>{
  await loadModel();
  app.listen(PORT, ():void=>{
    console.log(`Retinal OCT Express API running on http://localhost:${PORT}`);
  })
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server', err);
  process.exit(1);
});