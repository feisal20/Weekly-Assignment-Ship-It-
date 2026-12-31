import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { enabledModuleIds, isModuleEnabled } from '../src/core/moduleFlags.js';
import { completeCourse, enrol, resetLearningStoreForTests } from '../src/modules/learning/service.js';
import { createGig, findMatches } from '../src/modules/work/service.js';
import { createOrder, processSuccessfulCharge, resetMarketplaceStoreForTests, verifyPaystackSignature } from '../src/modules/marketplace/service.js';
import { getStoredReportForAuthorizedDemo, createAnonymousReport, getPublicStatus, openCase, listAuditEntries, resetSecurityStoreForTests } from '../src/modules/security/service.js';
import { listNotifications } from '../src/modules/notifications/service.js';
import { createHmac } from 'node:crypto';

beforeEach(() => { resetLearningStoreForTests(); resetMarketplaceStoreForTests(); resetSecurityStoreForTests(); });

describe('Ship It release controls', () => {
  it('treats an explicit empty ENABLED_MODULES as disabled and parses comma-separated ids', () => {
    expect(enabledModuleIds({ ENABLED_MODULES:'' })).toEqual([]);
    expect(isModuleEnabled('events',{ ENABLED_MODULES:'' })).toBe(false);
    expect(enabledModuleIds({ ENABLED_MODULES:'events, learning,work' })).toEqual(['events','learning','work']);
  });
});

describe('Learning to Work verified-skill journey', () => {
  it('does not verify a skill until an enrolled learner completes a course, and completion is idempotent', async () => {
    const gig=createGig({title:'Community project coordinator',description:'Coordinate a small local improvement project.',posterId:'poster-1',requiredSkills:['Project planning']});
    expect(findMatches(gig.id)).toEqual([]);
    expect(enrol('learner-1','community-project-basics')).toMatchObject({enrolled:true});
    const first=await completeCourse('learner-1','community-project-basics');
    expect(first?.alreadyCompleted).toBe(false);
    expect(findMatches(gig.id)?.[0]).toMatchObject({userId:'learner-1',score:100,matchedSkills:['Project planning']});
    const duplicate=await completeCourse('learner-1','community-project-basics');
    expect(duplicate?.alreadyCompleted).toBe(true);
    expect(duplicate?.completion.id).toBe(first?.completion.id);
  });
});

describe('Marketplace payment rules', () => {
  it('verifies the webhook signature and processes a successful reference only once', async () => {
    const created=createOrder({productId:'reusable-bottle',buyerId:'buyer-1',email:'buyer@example.test'});
    expect(created).not.toBeNull();
    const raw=Buffer.from(JSON.stringify({event:'charge.success',data:{reference:created!.order.reference,status:'success'}}));
    const secret='unit-test-secret';
    const signature=createHmac('sha512',secret).update(raw).digest('hex');
    expect(verifyPaystackSignature(raw,signature,secret)).toBe(true);
    expect(verifyPaystackSignature(raw,'bad-signature',secret)).toBe(false);
    const first=await processSuccessfulCharge(created!.order.reference);
    expect(first).toMatchObject({processed:true,duplicate:false,order:{status:'paid'}});
    const second=await processSuccessfulCharge(created!.order.reference);
    expect(second).toMatchObject({processed:false,duplicate:true});
    expect(listNotifications('seller-demo')).toEqual(expect.arrayContaining([expect.objectContaining({type:'marketplace.order.paid'})]));
  });
});

describe('Security anonymous-report rules', () => {
  it('stores no reporter identity, returns status by case code and records officer audit activity', () => {
    const submitted=createAnonymousReport({category:'safety',description:'A detailed safety concern that requires review.'});
    const stored=getStoredReportForAuthorizedDemo(submitted.id);
    expect(stored).toBeTruthy();
    expect(stored).not.toHaveProperty('reporterId');
    expect(stored).not.toHaveProperty('userId');
    expect(stored).not.toHaveProperty('ipAddress');
    expect(getPublicStatus(submitted.caseCode)).toMatchObject({caseCode:submitted.caseCode,status:'received'});
    openCase(submitted.id);
    expect(getPublicStatus(submitted.caseCode)).toMatchObject({status:'reviewing'});
    expect(listAuditEntries()).toEqual(expect.arrayContaining([expect.objectContaining({action:'case.opened',actorRole:'officer'})]));
  });
});

describe('Security API privacy boundary', () => {
  it('rejects extra identity fields because report input is strict', async () => {
    await request(app).post('/api/security/reports').send({category:'other',description:'This report text is long enough for validation.',email:'person@example.test'}).expect(400);
  });
});
