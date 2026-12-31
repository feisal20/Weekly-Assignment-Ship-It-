import express from 'express';
import cors from 'cors';
import { emit } from './core/events.js';
import { enabledModuleIds, isModuleEnabled } from './core/moduleFlags.js';
import { eventsManifest } from './modules/events/manifest.js';
import { eventsRouter } from './modules/events/index.js';
import { notificationsRouter } from './modules/notifications/index.js';
import { notificationsManifest } from './modules/notifications/manifest.js';
import { communitiesRouter } from './modules/communities.js';
import { learningManifest } from './modules/learning/manifest.js';
import { learningRouter } from './modules/learning/index.js';
import { workManifest } from './modules/work/manifest.js';
import { workRouter } from './modules/work/index.js';
import { marketplaceManifest } from './modules/marketplace/manifest.js';
import { marketplaceRouter } from './modules/marketplace/index.js';
import { securityManifest } from './modules/security/manifest.js';
import { securityRouter } from './modules/security/index.js';

export const app = express();
const allowedOrigins = (process.env.WEB_URL ?? '').split(',').map((value) => value.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)) : true }));
app.use(express.json({ verify:(req,_res,buffer)=>{(req as express.Request & {rawBody?:Buffer}).rawBody=Buffer.from(buffer);} }));
app.use('/api/communities', communitiesRouter);
app.get('/api/health', (_req,res) => res.json({ status:'ok' }));
const manifests = [eventsManifest,learningManifest,workManifest,marketplaceManifest,securityManifest];
app.get('/api/modules', (_req,res) => res.json({ modules:[notificationsManifest,...manifests.filter((item)=>isModuleEnabled(item.id))] }));
if (isModuleEnabled('events')) app.use('/api/events',eventsRouter);
if (isModuleEnabled('learning')) app.use('/api/learning',learningRouter);
if (isModuleEnabled('work')) app.use('/api/work',workRouter);
if (isModuleEnabled('marketplace')) app.use('/api/marketplace',marketplaceRouter);
if (isModuleEnabled('security')) app.use('/api/security',securityRouter);
app.use('/api/notifications',notificationsRouter);
app.post('/api/memberships/:communityId/join', async (req,res,next) => {
  try { const { userId,communityName } = req.body as { userId?:string; communityName?:string }; if(!userId)return res.status(400).json({error:'userId is required'}); await emit('membership.joined',{userId,communityId:req.params.communityId,communityName:communityName??req.params.communityId}); return res.status(201).json({joined:true,communityId:req.params.communityId}); }
  catch(error){return next(error);}
});
app.use((error:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{res.status(500).json({error:error instanceof Error?error.message:'Internal server error'});});

// Exported for tests and deployment diagnostics; values never include secrets.
export const enabledModulesAtBoot = enabledModuleIds();
