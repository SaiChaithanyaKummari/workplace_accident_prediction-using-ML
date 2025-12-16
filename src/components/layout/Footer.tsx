import { Shield, Github, Mail, ExternalLink } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-accent">
                <Shield className="w-5 h-5 text-accent-foreground" />
              </div>
              <span className="text-xl font-bold">SafePredict</span>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              AI-powered workplace accident prediction system. Protecting workers through data-driven safety insights.
            </p>
          </div>

          {/* Model Info */}
          <div>
            <h4 className="font-semibold mb-4">Technical Details</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Gradient Boosting Classifier
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Column Transformer Preprocessing
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                12,000+ Training Records
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex gap-4">
              <a
                href="#"
                className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-primary-foreground/20 text-center text-sm text-primary-foreground/50">
          <p>© {new Date().getFullYear()} SafePredict. Built for workplace safety excellence.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
