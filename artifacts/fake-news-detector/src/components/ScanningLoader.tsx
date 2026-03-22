import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";

export function ScanningLoader({ text = "AI Neural Scan in progress..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-8">
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Radar background */}
        <div className="absolute inset-0 rounded-full border border-primary/20 bg-primary/5" />
        <div className="absolute inset-4 rounded-full border border-primary/30" />
        <div className="absolute inset-8 rounded-full border border-primary/40" />
        
        {/* Pulse rings */}
        <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse-ring" />
        <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse-ring" style={{ animationDelay: "1s" }} />

        {/* Center Icon */}
        <div className="relative z-10 bg-background rounded-full p-4 border border-primary shadow-[0_0_30px_rgba(6,182,212,0.5)]">
          <ShieldAlert className="w-10 h-10 text-primary animate-pulse" />
        </div>

        {/* Scanning line */}
        <motion.div 
          className="absolute inset-0 overflow-hidden rounded-full z-20"
          initial={{ opacity: 1 }}
        >
          <motion.div
            className="w-full h-1/2 bg-gradient-to-b from-transparent to-primary/40 border-b-2 border-primary origin-top"
            animate={{ 
              rotate: 360 
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 2, 
              ease: "linear" 
            }}
            style={{ originX: 0.5, originY: 1 }}
          />
        </motion.div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="text-xl font-display font-semibold text-primary glow-text-primary">
          {text}
        </h3>
        <div className="flex gap-1 justify-center text-xs text-muted-foreground font-mono">
          <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>010110</motion.span>
          <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}>110010</motion.span>
          <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}>001101</motion.span>
        </div>
      </div>
    </div>
  );
}
