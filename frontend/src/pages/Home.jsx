import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import usePortfolioData from "../hooks/usePortfolioData";
import { useSmoothScroll } from "../components/SmoothScrollProvider";
import IntroAnimation from "../components/IntroAnimation";
import Navbar from "../components/Navbar";
import Hero from "../sections/home";
import About from "../sections/About";
import Skills from "../sections/Skills";
import Projects from "../sections/project";
import Experience from "../sections/Experience";
import Contact from "../sections/Contact";
import Footer from "../sections/Footer";
export default function Home() {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return sessionStorage.getItem("portfolio_intro_v2") === "true";
    } catch {
      return false;
    }
  });
  const handleIntroComplete = () => {
    setIntroDone(true);
    try {
      sessionStorage.setItem("portfolio_intro_v2", "true");
    } catch {
      // Ignore storage restrictions
    }
  };
  const {
    user,
    skills,
    projects,
    timelines,
    softwareApplications,
    loading,
    error,
    refetch,
    settings,
    isPreview,
    previewToken,
  } = usePortfolioData();
  const { scrollTo } = useSmoothScroll();
  useEffect(() => {
    document.title = 'Rajiv Jha — Computer Science Student · Aspiring AIML Engineer';
    const description = document.head.querySelector('meta[name="description"]');
    if (description) description.content = 'Rajiv Jha — B.Tech Computer Science student building toward AIML engineering through machine learning, algorithms, and full-stack software development.';
    document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach(tag => tag.remove());
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = 'https://portfolio-beta-ochre-90.vercel.app/';
    if (window.location.hash && !window.location.hash.startsWith('#preview=')) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) scrollTo(target, { offset: -64 });
    }
  }, [scrollTo]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const nodes = [...document.querySelectorAll('.studio-section-heading')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('reveal-ready'); observer.unobserve(entry.target); } });
    }, { threshold: 0.1 });
    nodes.forEach(node => { node.classList.add('reveal-section'); observer.observe(node); });
    return () => { observer.disconnect(); nodes.forEach(node => node.classList.remove('reveal-section','reveal-ready')); };
  }, [settings.visibility]);
  const copy = settings.copy;
  const visible = settings.visibility;
  if (isPreview && (loading || error))
    return (
      <div className="min-h-screen bg-[#FAF7F2] p-8 text-[#1C1917]">
        <h1 className="text-2xl font-semibold">Draft preview</h1>
        <p className="my-5" role="status">
          {error || "Loading your saved draft…"}
        </p>
        {error && <button onClick={refetch}>Try again</button>}{" "}
        <a href="/">Return to public portfolio</a>
      </div>
    );
  return (
    <MotionConfig reducedMotion="user">
      {!introDone && !isPreview && (
        <IntroAnimation onFinish={handleIntroComplete} />
      )}
      <div
        className="portfolio-studio"
        onClickCapture={
          isPreview
            ? (event) => {
                const anchor = event.target.closest?.('a[href^="#"]');
                if (anchor) {
                  const target = document.getElementById(
                    anchor.getAttribute("href").slice(1),
                  );
                  if (target) {
                    event.preventDefault();
                    target.scrollIntoView({
                      behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)",
                      ).matches
                        ? "auto"
                        : "smooth",
                    });
                  }
                }
              }
            : undefined
        }
      >
        <a href="#main-content" className="studio-skip-link">
          Skip to content
        </a>
        <Navbar user={user} sections={visible} />
        <main id="main-content">
          {isPreview && (
            <div className="portfolio-preview-banner" role="status">
              Draft preview · Not public · Expires after 15 minutes{" "}
              <a href="/">Exit preview</a>
            </div>
          )}
          <Hero
            user={user}
            projectCount={projects.length}
            copy={copy}
            sections={visible}
          />
          {visible.projects && (
            <Projects
              projects={projects}
              user={user}
              loading={loading}
              copy={copy}
              previewToken={previewToken}
            />
          )}
          {visible.about && (
            <About user={user} copy={copy} sections={visible} />
          )}
          {visible.skills && (
            <Skills
              skills={skills}
              softwareApplications={softwareApplications}
              copy={copy}
            />
          )}
          {visible.experience && timelines.length > 0 && (
            <Experience timelines={timelines} copy={copy} />
          )}
          {visible.contact && (
            <Contact user={user} copy={copy} preview={isPreview} />
          )}
        </main>
        <Footer user={user} copy={copy} />
        {error && (
          <div className="studio-load-notice" role="status">
            {error}{" "}
            <button type="button" onClick={refetch}>
              Try again
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
