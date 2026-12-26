const cleanups=new Set<()=>void>();
export const mediaSessionService={register(cleanup:()=>void){cleanups.add(cleanup);return()=>cleanups.delete(cleanup);},stopAll(){for(const cleanup of [...cleanups]){try{cleanup();}catch{}cleanups.delete(cleanup);}if('speechSynthesis'in window)window.speechSynthesis.cancel();}};
