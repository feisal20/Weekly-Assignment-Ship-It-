import dotenv from 'dotenv';
dotenv.config({ path:'../../.env' });
const { app } = await import('./app.js');
const port=Number(process.env.PORT ?? 4000);
app.listen(port,()=>console.log(`Commonplace API listening on port ${port}`));
