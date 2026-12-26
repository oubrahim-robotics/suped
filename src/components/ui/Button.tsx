import { motion,type HTMLMotionProps } from 'framer-motion';
export type ButtonProps=Omit<HTMLMotionProps<'button'>,'children'>&{variant?:'primary'|'soft'|'quiet';children:React.ReactNode};
export function Button({children,variant='primary',...props}:ButtonProps){return <motion.button whileTap={{scale:.97,y:2}} whileHover={{y:-2}} transition={{type:'spring',stiffness:400,damping:22}} className={`button button-${variant} ${props.className??''}`} {...props}>{children}</motion.button>}
