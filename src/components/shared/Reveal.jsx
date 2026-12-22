"use client";

import { motion, useReducedMotion } from "motion/react";

// Fades a section up once as it enters the viewport. Content is visible without JavaScript
// (initial state is only applied after hydration) and stays still for reduced motion.
const Reveal = ({ children, delay = 0, className, as = "div" }) => {
  const reduce = useReducedMotion();
  const Component = motion[as] || motion.div;
  if (reduce) return <Component className={className}>{children}</Component>;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Component>
  );
};

export default Reveal;
