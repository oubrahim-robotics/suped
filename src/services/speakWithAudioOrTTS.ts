export type AudioVoiceAdapter={play:(text:string,options:{language:string;voiceURI?:string|null})=>Promise<boolean>};
export type SpeakRequest={text:string;language:string;voiceURI?:string|null;audioAdapter?:AudioVoiceAdapter;tts:()=>Promise<void>};
/** Provider-neutral seam: a future hosted voice adapter may return audio, with local TTS as fallback. */
export async function speakWithAudioOrTTS(request:SpeakRequest){if(request.audioAdapter){try{if(await request.audioAdapter.play(request.text,{language:request.language,voiceURI:request.voiceURI}))return true;}catch{/* Keep the local speech fallback available when an adapter fails. */}}await request.tts();return true;}
