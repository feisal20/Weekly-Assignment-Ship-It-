import { z } from 'zod';
export const createGigSchema = z.object({ title:z.string().min(3).max(120), description:z.string().min(10).max(2000), posterId:z.string().min(1).max(100), requiredSkills:z.array(z.string().min(1).max(80)).min(1).max(20) });
export type Gig = z.infer<typeof createGigSchema> & { id:string; createdAt:string };
