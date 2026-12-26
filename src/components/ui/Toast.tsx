import { motion, AnimatePresence } from 'framer-motion';
export function Toast({message}:{message:string}){return <AnimatePresence>{message&&<motion.div className="toast" role="status" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}>{message}</motion.div>}</AnimatePresence>}
