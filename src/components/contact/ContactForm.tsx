"use client";

import { useRef, useState } from "react";
import { Send } from "lucide-react";
import { z } from "zod";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters"),
});

export function ContactForm() {
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [errorText, setErrorText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const parsed = contactSchema.safeParse({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
    });

    if (!parsed.success) {
      setErrorText(parsed.error.issues[0]?.message ?? "Please check your inputs");
      return;
    }

    setErrorText("");
    setSubmitted(true);
    formRef.current?.reset();

    showToast({
      title: "Message received",
      description: "Our support team typically replies within one business day.",
      tone: "success",
    });
  }

  return (
    <Card className="p-6 sm:p-8 gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-h3 text-midnight">Send us a message</h2>
        <p className="text-sm text-slate">
          Share order questions, seller onboarding help, or bug reports.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contact-name">Your Name</Label>
            <Input
              id="contact-name"
              name="name"
              placeholder="Nadia Rahman"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contact-email">Email Address</Label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input
            id="contact-subject"
            name="subject"
            placeholder="Order download or creator inquiry"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-message">Message</Label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            placeholder="Describe how we can help..."
            required
            className="w-full rounded-input bg-snow border border-fog p-3 text-sm text-midnight placeholder:text-slate focus:outline-none focus:border-iris focus:ring-2 focus:ring-iris/30"
          />
        </div>

        {errorText ? (
          <p className="text-xs font-medium text-error">{errorText}</p>
        ) : null}

        {submitted ? (
          <p className="text-xs font-medium text-success">
            Thanks for reaching out — we received your note.
          </p>
        ) : null}

        <Button type="submit" className="self-start">
          <Send size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Send Message</span>
        </Button>
      </form>
    </Card>
  );
}