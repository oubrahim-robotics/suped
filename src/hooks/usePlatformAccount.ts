import { useSyncExternalStore } from 'react';import type { AppState } from '../types';import { platformStore } from '../services/platformStore';
export function usePlatformAccount(email:string){return useSyncExternalStore(listener=>platformStore.subscribeAccount(email,listener),()=>platformStore.getAccount(email),()=>platformStore.getAccount(email)) as AppState|null;}
