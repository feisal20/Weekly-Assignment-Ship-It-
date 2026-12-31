import { describe, it, expect } from 'vitest';
import { createEvent, getEvent, listEvents } from '../src/modules/events/service.js';

const valid = {
  title: 'Service rule test event',
  description: 'A sufficiently detailed event description.',
  location: 'Nairobi',
  startsAt: '2027-02-10T10:00:00.000Z',
  endsAt: '2027-02-10T12:00:00.000Z',
  createdBy: 'service-test-user',
};

describe('Events service rules', () => {
  it('creates an event with a generated UUID and creation timestamp', () => {
    const event = createEvent(valid);
    expect(event.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(Number.isNaN(Date.parse(event.createdAt))).toBe(false);
    expect(event).toMatchObject(valid);
  });

  it('rejects a title shorter than 3 characters', () => {
    expect(() => createEvent({ ...valid, title: 'No' })).toThrow();
  });

  it('rejects a description shorter than 5 characters', () => {
    expect(() => createEvent({ ...valid, description: 'Tiny' })).toThrow();
  });

  it('rejects a location shorter than 2 characters', () => {
    expect(() => createEvent({ ...valid, location: 'X' })).toThrow();
  });

  it('rejects malformed date-time values', () => {
    expect(() => createEvent({ ...valid, startsAt: 'tomorrow' })).toThrow();
  });

  it('rejects an event whose end is equal to or before its start', () => {
    expect(() => createEvent({ ...valid, endsAt: valid.startsAt })).toThrow();
    expect(() => createEvent({ ...valid, endsAt: '2027-02-10T09:59:00.000Z' })).toThrow();
  });

  it('returns null for an unknown event id', () => {
    expect(getEvent('missing-event-id')).toBeNull();
  });

  it('lists events in ascending start-time order', () => {
    const later = createEvent({ ...valid, title: 'Later event', startsAt: '2027-03-12T10:00:00.000Z', endsAt: '2027-03-12T11:00:00.000Z' });
    const earlier = createEvent({ ...valid, title: 'Earlier event', startsAt: '2027-03-10T10:00:00.000Z', endsAt: '2027-03-10T11:00:00.000Z' });
    const items = listEvents();
    expect(items.findIndex(item => item.id === earlier.id)).toBeLessThan(items.findIndex(item => item.id === later.id));
  });
});
