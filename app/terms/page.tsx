import Navigation from "@/components/home/Navigation";
import Footer from "@/components/home/Footer";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-4xl font-black uppercase tracking-tighter font-heading mb-8">Terms of Service</h1>
        
        <div className="space-y-6 text-foreground/80">
          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">1. Acceptance of Terms</h2>
            <p>
              By accessing and using comicOS, you accept and agree to be bound by these Terms of Service. 
              If you do not agree to these terms, please do not use our service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">2. Use of Service</h2>
            <p>
              comicOS provides tools for creating comic books using AI-powered image generation. You agree to:
            </p>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>Use the service only for lawful purposes</li>
              <li>Not create content that violates any laws or regulations</li>
              <li>Not attempt to circumvent any security features</li>
              <li>Not use the service to create harmful, offensive, or inappropriate content</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">3. Intellectual Property</h2>
            <p>
              Content generated using FIBO by Bria.ai is created using fully licensed training data. 
              You retain ownership of the content you create, but grant us a license to store and process 
              it to provide our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">4. AI-Generated Content</h2>
            <p>
              Our service uses AI technology to generate images. While we strive for quality and accuracy, 
              we cannot guarantee specific results. You are responsible for reviewing and approving all 
              generated content before use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">5. Account Responsibilities</h2>
            <p>
              You are responsible for maintaining the security of your account and for all activities 
              that occur under your account. Notify us immediately of any unauthorized use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">6. Service Modifications</h2>
            <p>
              We reserve the right to modify or discontinue the service at any time, with or without notice. 
              We will not be liable to you or any third party for any modification, suspension, or 
              discontinuance of the service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">7. Limitation of Liability</h2>
            <p>
              comicOS is provided "as is" without warranties of any kind. We are not liable for any 
              damages arising from your use of the service, including but not limited to direct, indirect, 
              incidental, or consequential damages.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">8. Termination</h2>
            <p>
              We may terminate or suspend your account and access to the service at our sole discretion, 
              without prior notice, for conduct that we believe violates these Terms or is harmful to 
              other users, us, or third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">9. Changes to Terms</h2>
            <p>
              We reserve the right to update these Terms of Service at any time. Continued use of the 
              service after changes constitutes acceptance of the modified terms.
            </p>
          </section>

          <div className="pt-8 text-sm text-foreground/60">
            Last Updated: December 13, 2025
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
