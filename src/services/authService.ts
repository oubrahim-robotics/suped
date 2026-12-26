import type { KidSession } from '../types';
const SESSION_KEY='suped-kids-session-v1';
export const authService={
 getSession():KidSession|null{try{const raw=localStorage.getItem(SESSION_KEY);return raw?JSON.parse(raw) as KidSession:null;}catch{return null;}},
 async signIn(email:string,password:string,nickname:string):Promise<KidSession>{if(!email.trim()||!password.trim()||!nickname.trim())throw new Error('Please fill in each field.');const session:KidSession={id:crypto.randomUUID(),nickname:nickname.trim(),email:email.trim(),demo:false,createdAt:new Date().toISOString()};localStorage.setItem(SESSION_KEY,JSON.stringify(session));return session;},
 async demoSignIn(nickname='Explorer',email='parent@demo.local'):Promise<KidSession>{const session:KidSession={id:crypto.randomUUID(),nickname,email,demo:true,createdAt:new Date().toISOString()};localStorage.setItem(SESSION_KEY,JSON.stringify(session));return session;},
 signOut(){localStorage.removeItem(SESSION_KEY);}
};
