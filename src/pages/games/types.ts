import type { ActivityId,Language,Telemetry } from '../../types';
export type GameProps={onDone:(id:ActivityId)=>void;onHome:()=>void;onTelemetry:(patch:Partial<Telemetry>)=>void;onPrompt:(text:string)=>void;micAllowed:boolean;cameraAllowed:boolean;allowExternalAI:boolean;demo:boolean;language:Language;voiceURI:string|null;email:string;};
