import { motion } from 'framer-motion';import { Sparkles } from 'lucide-react';
export function ProgressPill({xp,level}:{xp:number;level:number}){return <motion.div className="progress-pill" layout aria-label={`${xp} experience points, level ${level}`}><span className="pill-icon"><Sparkles size={18}/></span><span><b>{xp} XP</b><small>Level {level}</small></span></motion.div>}
