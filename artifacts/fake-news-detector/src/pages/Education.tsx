import { BookOpen, AlertTriangle, Eye, Shield, Link2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Education() {
  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4 pt-8">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 text-primary glow-primary mb-2">
          <BookOpen className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-display font-bold">Misinformation Defense Guide</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Equip yourself with the knowledge to spot manipulation and verify sources manually.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass-card">
          <CardContent className="p-6 space-y-4">
            <div className="w-12 h-12 bg-destructive/20 text-destructive rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display">Common Tactics</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2"><strong className="text-foreground">Emotional Language:</strong> Uses fear, outrage, or extreme joy to bypass logical thinking.</li>
              <li className="flex gap-2"><strong className="text-foreground">False Attribution:</strong> Slapping a legitimate logo (like BBC or CNN) on a fabricated quote.</li>
              <li className="flex gap-2"><strong className="text-foreground">Decontextualization:</strong> Using real images or videos but claiming they represent a different event or time.</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-6 space-y-4">
            <div className="w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-display">The S.I.F.T. Method</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2"><strong className="text-primary">S</strong>top: Check your emotional reaction.</li>
              <li className="flex gap-2"><strong className="text-primary">I</strong>nvestigate the source: Who is sharing this?</li>
              <li className="flex gap-2"><strong className="text-primary">F</strong>ind better coverage: Are trusted outlets reporting it?</li>
              <li className="flex gap-2"><strong className="text-primary">T</strong>race context: Find the original image or quote.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="bg-card border border-white/10 rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Shield className="w-64 h-64" />
        </div>
        <h2 className="text-2xl font-bold font-display mb-6 relative z-10">Verification Checklist</h2>
        <div className="space-y-4 relative z-10">
          {[
            "Does the headline match the article content?",
            "Is there an author byline? Is it a real person?",
            "Check the date - is an old story being recirculated?",
            "Are there verifiable links to primary sources inside the text?",
            "Does the URL look strange? (e.g., cnn.com.co instead of cnn.com)"
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 bg-black/40 p-4 rounded-xl border border-white/5">
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 text-sm">
                {i + 1}
              </div>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
