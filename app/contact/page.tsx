"use client";

import { useState } from "react";
import Navigation from "@/components/home/Navigation";
import Footer from "@/components/home/Footer";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission (you can integrate with your backend later)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsSubmitting(false);
    setSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
    
    // Reset success message after 5 seconds
    setTimeout(() => setSubmitted(false), 5000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-4xl font-black uppercase tracking-tighter font-heading mb-4">Contact Us</h1>
        <p className="text-foreground/60 mb-12">
          Have questions or feedback? We'd love to hear from you.
        </p>
        
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Send us a message</h2>
            
            {submitted && (
              <div className="mb-6 p-4 bg-green-500/10 border-2 border-green-500/20 text-green-500">
                Thank you for your message! We'll get back to you soon.
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-foreground mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30"
                  placeholder="Your name"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-foreground mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30"
                  placeholder="you@example.com"
                />
              </div>
              
              <div>
                <label htmlFor="subject" className="block text-sm font-semibold text-foreground mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30"
                  placeholder="What's this about?"
                />
              </div>
              
              <div>
                <label htmlFor="message" className="block text-sm font-semibold text-foreground mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  className="w-full px-4 py-3 bg-background border-2 border-foreground/10 focus:border-accent-magenta outline-none transition-colors text-foreground placeholder:text-foreground/30 resize-none"
                  placeholder="Tell us what's on your mind..."
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full px-6 py-3.5 bg-accent-magenta hover:bg-accent-magenta/90 text-background font-bold uppercase tracking-wide transition-all transform hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
          
          {/* Contact Information */}
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Get in touch</h2>
            
            <div className="space-y-6">
              
              <div>
                <h3 className="font-semibold mb-2 text-accent-magenta">Community</h3>
                <p className="text-foreground/80">
                  Join our Discord community for updates, support, and to connect with other creators.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2 text-accent-magenta">Documentation</h3>
                <p className="text-foreground/80">
                  Check out our documentation for guides, tutorials, and API references.
                </p>
              </div>
              
              <div className="pt-6">
                <h3 className="font-semibold mb-4 text-accent-magenta">Powered by</h3>
                <p className="text-foreground/80">
                  comicOS uses <span className="font-semibold">FIBO by Bria.ai</span>, a cutting-edge 
                  AI model trained exclusively on fully licensed images, ensuring professional-grade 
                  results with complete commercial indemnity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
