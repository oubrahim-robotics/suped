import type { ActivityId } from '../types';
export type MapStop={id:ActivityId;title:string;zone:'meadow'|'forest'|'cove';kind:'quiz'|'game'|'optional';icon:string;xp:number;x:number;y:number};
export const journeyNodes:MapStop[]=[
 {id:'reading',title:'Reading Adventure',zone:'meadow',kind:'quiz',icon:'📖',xp:20,x:20,y:16},
 {id:'mirror',title:'Sound & Mirror Catcher',zone:'meadow',kind:'game',icon:'🔤',xp:20,x:50,y:16},
 {id:'story',title:'Story Read-Aloud',zone:'meadow',kind:'optional',icon:'📣',xp:20,x:80,y:16},
 {id:'focus',title:'Focus Explorer',zone:'forest',kind:'quiz',icon:'🎯',xp:20,x:80,y:47},
 {id:'gonogo',title:'Firefly Go/No-Go',zone:'forest',kind:'game',icon:'✨',xp:20,x:50,y:47},
 {id:'memory',title:'Memory Stepping Stones',zone:'forest',kind:'game',icon:'🪷',xp:20,x:20,y:47},
 {id:'tracing',title:'Smooth Tracing Trail',zone:'cove',kind:'game',icon:'✏️',xp:20,x:20,y:78},
 {id:'feelings',title:'Feelings & Comfort',zone:'cove',kind:'quiz',icon:'💚',xp:20,x:50,y:78},
 {id:'bubble',title:'Bubble Pop Meadow',zone:'cove',kind:'game',icon:'🫧',xp:20,x:80,y:78}
];
