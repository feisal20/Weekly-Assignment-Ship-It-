import { apiFetch } from '../api';
import type { Community } from '../data';
export async function searchCommunities(query:string,signal:AbortSignal):Promise<Community[]> {
 const result=await apiFetch<{items:Community[]}>(`/api/communities${query.trim()?`?q=${encodeURIComponent(query.trim())}`:''}`,{signal}); return result.items;
}
