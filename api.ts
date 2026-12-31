// In production, the Vercel /api rewrite proxies these relative paths to Render.
// Set VITE_API_URL only when intentionally calling a different API origin directly.
const configuredApiUrl = (import.meta.env.VITE_API_URL ?? '').trim();
const API_BASE_URL = configuredApiUrl ? configuredApiUrl.replace(/\/$/, '') : (import.meta.env.DEV ? 'http://localhost:4000' : '');
export class ApiError extends Error { constructor(message:string,public readonly status:number,public readonly details?:unknown){super(message);this.name='ApiError';} }
export async function apiFetch<T>(path:string,options:RequestInit={}) : Promise<T> {
  const headers=new Headers(options.headers); if(options.body && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
  const response=await fetch(`${API_BASE_URL}${path.startsWith('/')?path:`/${path}`}`,{...options,headers});
  const contentType=response.headers.get('content-type') ?? ''; const body=contentType.includes('application/json')?await response.json():await response.text();
  if(!response.ok){const message=body && typeof body==='object' && 'error' in body?String((body as {error:unknown}).error):`Request failed (${response.status})`;throw new ApiError(message,response.status,body);}
  return body as T;
}
