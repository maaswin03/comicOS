import Navigation from "@/components/home/Navigation";
import Footer from "@/components/home/Footer";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-4xl font-black uppercase tracking-tighter font-heading mb-8">Privacy Policy</h1>
        
        <div className="space-y-6 text-foreground/80">
          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us when you create an account, use our services, 
              or communicate with us. This includes your email address, username, and any content you create 
              using our platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">2. How We Use Your Information</h2>
            <p>
              We use the information we collect to provide, maintain, and improve our services, including:
            </p>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>Creating and managing your account</li>
              <li>Processing and storing your comic projects</li>
              <li>Generating images using AI technology</li>
              <li>Communicating with you about updates and features</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">3. Data Storage and Security</h2>
            <p>
              Your data is stored securely using industry-standard encryption. We use Supabase for our backend 
              infrastructure, which provides enterprise-grade security and compliance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">4. AI-Generated Content</h2>
            <p>
              Content generated using our platform is powered by FIBO by Bria.ai, which is trained exclusively 
              on licensed images. You retain ownership of the content you create, subject to our Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">5. Data Sharing</h2>
            <p>
              We do not sell your personal information. We may share your information with service providers 
              who help us operate our platform, and as required by law.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">6. Your Rights</h2>
            <p>
              You have the right to access, update, or delete your personal information at any time. 
              You can manage your account settings or contact us for assistance.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4 text-foreground">7. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of any changes by 
              posting the new policy on this page and updating the "Last Updated" date.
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
