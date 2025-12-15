export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-background border-t border-foreground/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-xs text-foreground/40 uppercase tracking-wider font-semibold">
            © {currentYear} comicOS. All rights reserved.
          </div>

          <div className="flex gap-8">
            <a href="/privacy" className="text-xs text-foreground/40 hover:text-accent-magenta transition-colors uppercase tracking-wider font-semibold">Privacy Policy</a>
            <a href="/terms" className="text-xs text-foreground/40 hover:text-accent-magenta transition-colors uppercase tracking-wider font-semibold">Terms of Service</a>
            <a href="/contact" className="text-xs text-foreground/40 hover:text-accent-magenta transition-colors uppercase tracking-wider font-semibold">Contact</a>
          </div>

          <div className="text-xs text-foreground/40 uppercase tracking-wider font-semibold">
            Powered by <span className="text-accent-magenta">FIBO by Bria.ai</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
