import { randomUUID } from 'node:crypto';
export type AuditActorRole='officer'|'admin'|'system';
export type AuditEntry={id:string;action:string;resourceType:string;resourceId:string;actorRole:AuditActorRole;createdAt:string};
const entries:AuditEntry[]=[];
export function appendAudit(input:Omit<AuditEntry,'id'|'createdAt'>){const entry:AuditEntry={...input,id:randomUUID(),createdAt:new Date().toISOString()};entries.push(entry);return entry;}
export function listAudit(){return [...entries].sort((a,b)=>a.createdAt.localeCompare(b.createdAt));}
export function resetAuditForTests(){entries.length=0;}
