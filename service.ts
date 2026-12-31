import { apiFetch } from '../../core/api';
export interface PlatformEvent {id:string;title:string;description:string;location:string;startsAt:string;endsAt:string;capacity:number;rsvpCount:number;spotsRemaining:number;communityId?:string;createdBy:string;createdAt:string;}
export const getEvents=()=>apiFetch<{items:PlatformEvent[]}>('/api/events');
export const getEvent=(id:string)=>apiFetch<PlatformEvent>(`/api/events/${id}`);
export const createEvent=(input:Omit<PlatformEvent,'id'|'createdAt'|'rsvpCount'|'spotsRemaining'|'capacity'> & {capacity?:number})=>apiFetch<Omit<PlatformEvent,'rsvpCount'|'spotsRemaining'>>('/api/events',{method:'POST',body:JSON.stringify(input)});
export const rsvpEvent=(id:string,userId:string)=>apiFetch<{rsvp:boolean;event:PlatformEvent}>(`/api/events/${id}/rsvp`,{method:'POST',body:JSON.stringify({userId})});
