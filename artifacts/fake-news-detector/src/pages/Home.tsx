import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { ShieldAlert, Zap, Search, Activity, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function Home() {
  const [_, setLocation] = useLocation();
  const [quickUrl, setQuickUrl] = useState("");

  const handleQuickScan = (e: React.FormEvent) => {
    e.preventDefault();
    if(quickUrl) setLocation(`/analyzer?url=${encodeURIComponent(quickUrl)}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 flex flex-col items-center justify-center text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute -top-10 bg-primary/20 blur-[100px] w-96 h-96 rounded-full mix-blend-screen pointer-events-none"
        />
        
        <Badge variant="glow" className="mb-6 animate-in slide-in-from-bottom-4 fade-in">
          <Zap className="w-3 h-3 mr-1" /> Powered by Replit AI Integration
        </Badge>
        
        <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight max-w-4xl leading-tight mb-6">
          Uncover the truth with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Neural Verification</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10">
          Advanced AI models scan text, URLs, and screenshots to detect fake news, bias, and manipulation in milliseconds.
        </p>

        {/* Quick Scanner */}
        <form onSubmit={handleQuickScan} className="w-full max-w-2xl relative flex items-center z-10 group">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <div className="relative flex w-full items-center bg-card/80 backdrop-blur-xl border border-white/10 rounded-full p-2 shadow-2xl">
            <Search className="w-6 h-6 text-muted-foreground ml-4" />
            <Input 
              value={quickUrl}
              onChange={(e) => setQuickUrl(e.target.value)}
              placeholder="Paste a news URL, tweet, or claim to verify..." 
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base h-12"
            />
            <Button type="submit" size="lg" className="rounded-full px-8 text-base shrink-0">
              Scan Now
            </Button>
          </div>
        </form>

        <div className="mt-8 flex gap-4 text-sm text-muted-foreground">
          <span>Or try analyzing:</span>
          <Link href="/analyzer?tab=screenshot" className="text-primary hover:underline">Screenshots</Link>
          <span className="opacity-50">•</span>
          <Link href="/analyzer?tab=whatsapp" className="text-primary hover:underline">WhatsApp Forwards</Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        {[
          { title: "Deep Text Analysis", icon: Search, desc: "NLP models detect sensationalism, emotional manipulation, and logical fallacies." },
          { title: "Source Cross-Checking", icon: ShieldAlert, desc: "Claims are automatically checked against databases of trusted news organizations." },
          { title: "Trending Fakes Dashboard", icon: Activity, desc: "Stay ahead of viral misinformation campaigns spreading on social media." }
        ].map((feature, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-8 rounded-2xl group hover:-translate-y-1 transition-transform duration-300"
          >
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
              <feature.icon className="w-6 h-6 text-primary glow-text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-card p-10 md:p-16 text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('/images/ai-brain.png')] bg-contain bg-no-repeat bg-center opacity-10 pointer-events-none mix-blend-luminosity" />
        <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 relative z-10">Join the fight against misinformation</h2>
        <p className="text-muted-foreground max-w-xl mx-auto mb-8 relative z-10">
          Our community-driven platform combines AI processing with human verification. Report suspicious content to help train our models.
        </p>
        <div className="flex justify-center gap-4 relative z-10">
          <Button asChild size="lg" className="rounded-full px-8">
            <Link href="/report">Report Fake News</Link>
          </Button>
          <Button asChild variant="glass" size="lg" className="rounded-full px-8">
            <Link href="/education">Learn to Spot Fakes <ChevronRight className="w-4 h-4 ml-2" /></Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

// Needed for Badge component in Home
function Badge({ children, className, variant = "default" }: any) {
  return (
    <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-primary/50 bg-primary/10 text-primary glow-primary ${className}`}>
      {children}
    </div>
  )
}
