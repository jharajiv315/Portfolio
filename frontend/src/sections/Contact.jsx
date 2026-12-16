import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  Mail,
  Loader2,
  ShieldAlert,
  X,
} from "lucide-react";
import axios from "axios";
import { API_URL } from "../config";
import { APPLE_EASE, AppleSectionFrame } from "../components/ScrollReveal";
import { detectAbusiveContent } from "../lib/moderation";

export default function Contact({ user, copy = {}, preview = false }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "Web Development",
    idea: "",
  });
  const [loading, setLoading] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [humbleNotice, setHumbleNotice] = useState(null);
  const pending = useRef(false);
  const formRef = useRef(null);
  const receipt = useRef('');

  useEffect(() => {
    if (!humbleNotice) return;
    const timer = setTimeout(() => setHumbleNotice(null), 5200);
    return () => clearTimeout(timer);
  }, [humbleNotice]);

  const validate = values => {
    const errors = {};
    if (values.name.trim().length < 3) {
      errors.name = "Enter at least 3 characters for your name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = "Enter a valid email address so I can reply.";
    }
    const phoneDigits = values.phone.replace(/\D/g, "");
    if (values.phone.trim() && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      errors.phone = "Enter a valid phone number or leave it blank.";
    }
    if (values.idea.trim().length < 5) {
      errors.idea = "Tell me a little more (at least 5 characters).";
    }
    return errors;
  };
  const change = (e) => {
    const next = {...form, [e.target.name]:e.target.value}; setForm(next);
    if (fieldErrors[e.target.name]) setFieldErrors(validate(next));
    setError('');
  };
  const submit = async (e) => {
    e.preventDefault();
    if (pending.current) return;
    if (preview) {
      setError("Contact submission is disabled in preview.");
      return;
    }
    setError("");
    const invalid = validate(form); setFieldErrors(invalid);
    if (Object.keys(invalid).length) {
      formRef.current?.elements.namedItem(Object.keys(invalid)[0])?.focus(); return;
    }

    const moderation = detectAbusiveContent(`${form.name} ${form.idea}`);
    if (moderation.flagged) {
      setHumbleNotice({
        title: "Be humble",
        body: "Please keep the conversation respectful and avoid using abusive words.",
      });
      formRef.current?.elements.namedItem("idea")?.focus();
      return;
    }

    pending.current = true;
    setLoading(true);
    try {
      const phoneLine = form.phone.trim() ? `\nClient Phone: ${form.phone.trim()}` : "";
      await axios.post(
        `${API_URL}/api/v1/message/send`,
        {
          senderName: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          subject: `[${form.service}] Inquiry from ${form.name.trim()}`,
          message: `Client Email: ${form.email.trim()}${phoneLine}\nService Requested: ${form.service}\n\nProject Idea / Inquiry:\n${form.idea.trim()}`,
        },
        { withCredentials: true, timeout: 45000 },
      );
      receipt.current = form.email.trim();
      setSent(true);
      setForm({ name: "", email: "", phone: "", service: "Web Development", idea: "" });
    } catch (err) {
      const serverMsg = err.response?.data?.message || "";
      if (serverMsg.toLowerCase().includes("be humble") || serverMsg.toLowerCase().includes("abusive")) {
        setHumbleNotice({
          title: "Be humble",
          body: "Please keep the conversation respectful and avoid using abusive words.",
        });
      } else {
        setError(
          serverMsg ||
            "Your message couldn’t be sent. Please try again or email me directly.",
        );
      }
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };
  return (
    <section id="contact" className="studio-section contact-section">
      <AppleSectionFrame className="studio-container contact-layout">
        <div>
          <p className="studio-eyebrow">05 / Start a conversation</p>
          <h2>
            {copy.contactTitle}
            <br />
            <em>{copy.contactAccent}</em>
          </h2>
          <p className="contact-intro">{copy.contactIntro}</p>
          {user?.email && (
            <a href={`mailto:${user.email}`} className="contact-email">
              <Mail size={18} />
              {user.email}
              <ArrowUpRight size={17} />
            </a>
          )}
          <p className="contact-note">
            Your message goes directly to my dashboard.
          </p>
        </div>
        <div className="contact-panel">
          {sent ? (
            <div className="contact-success" role="status">
              <CheckCircle2 size={36} />
              <h3>Message received.</h3>
              <p>
                Your inquiry is saved in my dashboard. I’ll reply to {receipt.current}.
              </p>
              <button
                type="button"
                className="studio-button studio-button-outline"
                onClick={() => setSent(false)}
              >
                Send another message <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate aria-label="Contact Rajiv" aria-busy={loading}>
              <fieldset disabled={loading || preview} className="min-w-0">
              <legend className="sr-only">Send a portfolio inquiry</legend>
              <div className="contact-field-row">
                <div>
                  <label htmlFor="contact-name">Your name</label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={change}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    required
                    maxLength={100}
                    placeholder="How should I address you?"
                  />
                  {fieldErrors.name && <p id="contact-name-error" className="contact-error" role="alert">{fieldErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email">Email address</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={change}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                    required
                    maxLength={254}
                    placeholder="you@example.com"
                  />
                  {fieldErrors.email && <p id="contact-email-error" className="contact-error" role="alert">{fieldErrors.email}</p>}
                </div>
              </div>
              <label htmlFor="contact-phone">
                Phone number <span className="font-normal text-[#78716C]">(optional)</span>
              </label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={change}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'contact-phone-error' : undefined}
                maxLength={24}
                placeholder="+91 98765 43210"
              />
              {fieldErrors.phone && <p id="contact-phone-error" className="contact-error" role="alert">{fieldErrors.phone}</p>}
              <label htmlFor="contact-service">What can I help with?</label>
              <select
                id="contact-service"
                name="service"
                value={form.service}
                onChange={change}
              >
                <option>Web Development</option>
                <option>Full Stack Application</option>
                <option>Frontend & UI/UX Design</option>
                <option>AI & API Integration</option>
                <option>Collaboration</option>
                <option>Others</option>
              </select>
              <label htmlFor="contact-idea">Your message</label>
              <textarea
                id="contact-idea"
                name="idea"
                rows={5}
                required
                maxLength={5000}
                value={form.idea}
                onChange={change}
                placeholder="Tell me a little about your idea…"
                aria-invalid={Boolean(fieldErrors.idea)}
                aria-describedby="contact-message-help contact-idea-error"
              />
              <p id="contact-message-help" className="contact-field-help">{form.idea.length}/5000 characters · Please don’t include passwords or sensitive details.</p>
              {fieldErrors.idea && <p id="contact-idea-error" className="contact-error" role="alert">{fieldErrors.idea}</p>}
              {preview && <p className="contact-field-help">Submissions are disabled in draft preview.</p>}
              {error && (
                <p id="contact-error" className="contact-error" role="alert">
                  {error}
                </p>
              )}
              <div className="contact-submit">
                <span role="status">{loading ? "Saving your inquiry… Please keep this page open." : "No mailing lists. Just a conversation."}</span>
                <button
                  type="submit"
                  className="studio-button"
                  disabled={loading || preview}
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send message <ArrowUpRight size={17} />
                    </>
                  )}
                </button>
              </div>
              </fieldset>
            </form>
          )}
        </div>
      </AppleSectionFrame>

      {/* Smooth Apple-style frosted-glass moderation popup */}
      <AnimatePresence>
        {humbleNotice && (
          <motion.div
            key="humble-notice"
            role="alert"
            aria-live="assertive"
            initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, scale: 0.97, filter: "blur(2px)" }}
            transition={{ duration: 0.42, ease: APPLE_EASE }}
            className="fixed bottom-6 left-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-[#E8E1D5]/90 bg-[#FFFDF9]/90 px-5 py-4 shadow-[0_20px_50px_-12px_rgba(28,25,23,0.18)] backdrop-blur-xl"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B84A1C]/10 text-[#B84A1C]">
                <ShieldAlert size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold tracking-tight text-[#1C1917]">
                  {humbleNotice.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#57534E]">
                  {humbleNotice.body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHumbleNotice(null)}
                aria-label="Dismiss notice"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#78716C] transition-colors hover:bg-[#EFE7D8] hover:text-[#1C1917]"
              >
                <X size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
