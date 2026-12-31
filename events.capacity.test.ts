import { beforeEach,describe,expect,it } from 'vitest';
import { createEvent,resetEventsStoreForTests,rsvpToEvent } from '../src/modules/events/service.js';
const valid={title:'Last seat meetup',description:'A small event with limited capacity.',location:'Nairobi',startsAt:'2027-04-20T09:00:00.000Z',endsAt:'2027-04-20T11:00:00.000Z',createdBy:'host-1',capacity:1};
beforeEach(()=>resetEventsStoreForTests());
describe('Events capacity and RSVP rules',()=>{
 it('allows only one attendee when there is one seat left',async()=>{const event=createEvent(valid);expect((await rsvpToEvent(event.id,'person-1')).kind).toBe('created');expect((await rsvpToEvent(event.id,'person-2')).kind).toBe('full');});
 it('rejects a duplicate RSVP even when the final seat is already occupied',async()=>{const event=createEvent(valid);await rsvpToEvent(event.id,'person-1');expect((await rsvpToEvent(event.id,'person-1')).kind).toBe('duplicate');});
});
