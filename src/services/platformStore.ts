import type { AppState,TherapistRequest } from '../types';
const ACCOUNT_PREFIX='suped-platform-account:';const REQUESTS_KEY='suped-platform-therapist-requests';const EVENTS_KEY='suped-platform-events';
const cache=new Map<string,AppState|null>();const accountListeners=new Map<string,Set<()=>void>>();const requestListeners=new Set<()=>void>();const eventListeners=new Set<()=>void>();
export function normalizeParentEmail(email:string){return email.trim().toLocaleLowerCase();}
export function platformAccountKey(email:string){return `${ACCOUNT_PREFIX}${encodeURIComponent(normalizeParentEmail(email))}`;}
function parse<T>(raw:string|null,fallback:T):T{if(!raw)return fallback;try{return JSON.parse(raw) as T;}catch{return fallback;}}
function notifyAccount(email:string){accountListeners.get(normalizeParentEmail(email))?.forEach(fn=>fn());}
export const platformStore={
 getAccount(email:string):AppState|null{const normalized=normalizeParentEmail(email);if(cache.has(normalized))return cache.get(normalized)??null;const value=parse<AppState|null>(localStorage.getItem(platformAccountKey(normalized)),null);cache.set(normalized,value);return value;},
 saveAccount(email:string,state:AppState){const normalized=normalizeParentEmail(email);const serialized=JSON.stringify(state);const old=localStorage.getItem(platformAccountKey(normalized));if(old===serialized)return;localStorage.setItem(platformAccountKey(normalized),serialized);cache.set(normalized,state);notifyAccount(normalized);if(!old&&state.session)this.logEvent({type:'signup',parentEmail:normalized,childNickname:state.session.nickname,at:new Date().toISOString()});},
 deleteAccount(email:string){const normalized=normalizeParentEmail(email);localStorage.removeItem(platformAccountKey(normalized));cache.set(normalized,null);notifyAccount(normalized);const requests=this.getRequests().filter(r=>normalizeParentEmail(r.parentEmail)!==normalized);localStorage.setItem(REQUESTS_KEY,JSON.stringify(requests));requestListeners.forEach(fn=>fn());const events=this.getEvents().filter(e=>!e.parentEmail||normalizeParentEmail(String(e.parentEmail))!==normalized);localStorage.setItem(EVENTS_KEY,JSON.stringify(events));eventListeners.forEach(fn=>fn());},
 subscribeAccount(email:string,listener:()=>void){const normalized=normalizeParentEmail(email);const listeners=accountListeners.get(normalized)??new Set();listeners.add(listener);accountListeners.set(normalized,listeners);return()=>{listeners.delete(listener);if(!listeners.size)accountListeners.delete(normalized);};},
 getRequests():TherapistRequest[]{return parse(localStorage.getItem(REQUESTS_KEY),[] as TherapistRequest[]);},
 saveRequest(request:TherapistRequest){const requests=this.getRequests();const isNew=!requests.some(r=>r.id===request.id);const next=isNew?[request,...requests]:requests.map(r=>r.id===request.id?request:r);localStorage.setItem(REQUESTS_KEY,JSON.stringify(next));requestListeners.forEach(fn=>fn());if(isNew)this.logEvent({type:'report-shared',parentEmail:request.parentEmail,therapistName:request.therapistName,at:request.createdAt});},
 subscribeRequests(listener:()=>void){requestListeners.add(listener);return()=>requestListeners.delete(listener);},
 getRequestSnapshot(){return localStorage.getItem(REQUESTS_KEY)??'[]';},
 getAccounts(){const values:AppState[]=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(ACCOUNT_PREFIX)){const value=parse<AppState|null>(localStorage.getItem(key),null);if(value?.session)values.push(value);}}return values;},
 getEvents(){return parse<Array<Record<string,unknown>>>(localStorage.getItem(EVENTS_KEY),[]);},
 logEvent(event:Record<string,unknown>){const events=[event,...this.getEvents()].slice(0,250);localStorage.setItem(EVENTS_KEY,JSON.stringify(events));eventListeners.forEach(fn=>fn());},
 subscribeEvents(listener:()=>void){eventListeners.add(listener);return()=>eventListeners.delete(listener);},
 getEventSnapshot(){return localStorage.getItem(EVENTS_KEY)??'[]';}
};
if(typeof window!=='undefined')window.addEventListener('storage',event=>{if(!event.key)return;if(event.key.startsWith(ACCOUNT_PREFIX)){const email=decodeURIComponent(event.key.slice(ACCOUNT_PREFIX.length));cache.set(email,parse<AppState|null>(event.newValue,null));notifyAccount(email);}if(event.key===REQUESTS_KEY)requestListeners.forEach(fn=>fn());if(event.key===EVENTS_KEY)eventListeners.forEach(fn=>fn());});
export function usePlatformAccountSnapshot(email:string){return platformStore.getAccount(email);}
