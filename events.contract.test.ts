import { describe,it,expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { createEventSchema } from '../src/modules/events/schema.js';
import { eventsManifest } from '../src/modules/events/manifest.js';
const valid={title:'Community design meetup',description:'A practical evening to share work and learn together.',location:'Nairobi',startsAt:'2027-01-10T10:00:00.000Z',endsAt:'2027-01-10T12:00:00.000Z',createdBy:'user-1'};
describe('Events API contract',()=>{
 it('exposes a valid module manifest and feature flag metadata',()=>{expect(eventsManifest).toMatchObject({id:'events',apiBasePath:'/api/events',featureFlag:'FEATURE_EVENTS'});expect(createEventSchema.safeParse(valid).success).toBe(true);});
 it('creates, lists, and retrieves an event using the documented shape',async()=>{const created=await request(app).post('/api/events').send(valid).expect(201);expect(created.body).toMatchObject(valid);expect(created.body.id).toBeTypeOf('string');const list=await request(app).get('/api/events').expect(200);expect(list.body.items.some((item:{id:string})=>item.id===created.body.id)).toBe(true);await request(app).get(`/api/events/${created.body.id}`).expect(200);});
 it('rejects an invalid date range',async()=>{await request(app).post('/api/events').send({...valid,endsAt:'2027-01-10T09:00:00.000Z'}).expect(400);});
 it('creates a membership notification through the domain-event listener',async()=>{await request(app).post('/api/memberships/design-circle/join').send({userId:'contract-user',communityName:'Design Circle'}).expect(201);const result=await request(app).get('/api/notifications?userId=contract-user').expect(200);expect(result.body.items[0]).toMatchObject({type:'membership.joined',title:'Welcome to the community',message:'You joined Design Circle.',read:false});});
});
