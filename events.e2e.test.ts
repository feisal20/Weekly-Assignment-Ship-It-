import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';

const valid = {
  title: 'E2E community workshop',
  description: 'A hands-on workshop for community members.',
  location: 'Nairobi',
  startsAt: '2027-04-20T09:00:00.000Z',
  endsAt: '2027-04-20T11:00:00.000Z',
  createdBy: 'e2e-user',
};

describe('Events API end-to-end', () => {
  it('creates an event and returns it from list and detail endpoints', async () => {
    const created = await request(app).post('/api/events').send(valid).expect(201);
    expect(created.body).toMatchObject(valid);
    expect(created.body.id).toBeTruthy();

    const list = await request(app).get('/api/events').expect(200);
    expect(list.body.items).toEqual(expect.arrayContaining([expect.objectContaining({ id: created.body.id })]));

    const detail = await request(app).get(`/api/events/${created.body.id}`).expect(200);
    expect(detail.body).toMatchObject({ id: created.body.id, ...valid });
  });

  it('rejects invalid payloads with HTTP 400 and a useful validation response', async () => {
    const response = await request(app).post('/api/events').send({ ...valid, title: 'x' }).expect(400);
    expect(response.body.error).toBe('Invalid event');
    expect(response.body.issues).toBeInstanceOf(Array);
  });

  it('rejects end times that are not after start times', async () => {
    await request(app).post('/api/events').send({ ...valid, endsAt: valid.startsAt }).expect(400);
  });

  it('returns HTTP 404 for an unknown event', async () => {
    const response = await request(app).get('/api/events/no-such-event').expect(404);
    expect(response.body.error).toBe('Event not found');
  });

  it('exposes Events in the module catalogue when the feature is enabled', async () => {
    const response = await request(app).get('/api/modules').expect(200);
    expect(response.body.modules).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'events', apiBasePath: '/api/events' })]));
  });
});
