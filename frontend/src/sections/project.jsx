import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Github, ArrowRight, Maximize2 } from "lucide-react";
import ProjectDetailModal, {
  resolveBannerFallback,
} from "../components/ProjectDetailModal";

function getShortBrief(description = "") {
  const clean = String(description).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const first = sentences[0] || "";
  if (first.length >= 135 || sentences.length === 1) {
    return first.length > 185
      ? `${first.slice(0, 182).replace(/\s+\S*$/, "")}…`
      : first;
  }
  const two = `${first} ${sentences[1]}`;
  if (two.length <= 195) return two;
  return first;
}

function DeckCardContent({ project, index, total, onInspect }) {
  const tech = (
    Array.isArray(project.technologies)
      ? project.technologies
      : String(project.technologies || "").split(",")
  )
    .map((t) => t.trim())
    .filter(Boolean);

  const hasGitRepo =
    project.gitRepoLink &&
    project.gitRepoLink.trim() !== "" &&
    !project.gitRepoLink.includes("[ADD");

  const hasLiveLink =
    project.projectLink &&
    project.projectLink.trim() !== "" &&
    !project.projectLink.includes("[ADD");

  const fallbackSrc = resolveBannerFallback(project);
  const bannerSrc = project.projectBanner?.url || fallbackSrc;
  const brief = getShortBrief(project.description);

  return (
    <>
      {/* Left Column: Softly rounded square thumbnail + project title below it */}
      <div className="stack-card-left">
        <button
          type="button"
          className="stack-thumb-trigger"
          onClick={() => onInspect(index)}
          aria-label={`Inspect ${project.title} details`}
        >
          <div className="stack-thumb-frame">
            {bannerSrc ? (
              <img
                src={bannerSrc}
                alt={`${project.title} preview`}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                onError={(e) => {
                  if (
                    fallbackSrc &&
                    e.currentTarget.dataset.fallbackApplied !== "1"
                  ) {
                    e.currentTarget.dataset.fallbackApplied = "1";
                    e.currentTarget.src = fallbackSrc;
                  } else {
                    e.currentTarget.style.display = "none";
                  }
                }}
              />
            ) : (
              <span className="stack-thumb-fallback">{project.title}</span>
            )}
            <span className="stack-thumb-pill" aria-hidden="true">
              <Maximize2 size={13} />
              Quick view
            </span>
          </div>
        </button>

        <h3 className="stack-card-title">
          <button
            type="button"
            onClick={() => onInspect(index)}
            aria-label={`Open full details for ${project.title}`}
          >
            <span>{project.title}</span>
            <ArrowUpRight size={22} className="stack-title-arrow" />
          </button>
        </h3>
      </div>

      {/* Right Column: Concise brief + tech chips + actions */}
      <div className="stack-card-right">
        <div className="stack-card-meta">
          <span className="stack-card-category">
            {project.stack || "Software Project"}
          </span>
          <span className="stack-card-counter">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        <p className="stack-card-brief">{brief}</p>

        {tech.length > 0 && (
          <div className="stack-card-tech" aria-label="Key technologies">
            {tech.slice(0, 4).map((t) => (
              <span key={t}>{t}</span>
            ))}
            {tech.length > 4 && (
              <span title={tech.slice(4).join(", ")}>+{tech.length - 4}</span>
            )}
          </div>
        )}

        <div className="stack-card-actions">
          <button
            type="button"
            className="stack-detail-btn"
            onClick={() => onInspect(index)}
          >
            View project details
            <ArrowRight size={15} />
          </button>

          <div className="stack-external-links">
            {hasGitRepo && (
              <a
                href={project.gitRepoLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                onClick={(e) => e.stopPropagation()}
              >
                <Github size={15} />
                <span>GitHub</span>
              </a>
            )}
            {hasLiveLink && (
              <a
                href={project.projectLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.title} live demo`}
                onClick={(e) => e.stopPropagation()}
              >
                <span>Live demo</span>
                <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function PinnedDeckCard({ project, index, total, progress, onInspect }) {
  const isDarkCard = index % 2 === 1;
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const behindCount = total - 1 - index;

  const step = total > 1 ? 1 / (total - 1) : 1;
  const arriveStart = isFirst ? 0 : (index - 1) * step + step * 0.06;
  const arriveEnd = isFirst ? 0 : isLast ? 1 : index * step;
  const fadeEnd = isFirst
    ? 0
    : Math.min(arriveEnd, arriveStart + (arriveEnd - arriveStart) * 0.22);

  // Slide incoming card smoothly up from below to stack over previous cards.
  const enterYInput = isFirst
    ? [0, 1]
    : isLast
      ? [0, arriveStart, 1]
      : [0, arriveStart, arriveEnd, 1];
  const enterYOutput = isFirst
    ? ["0%", "0%"]
    : isLast
      ? ["112%", "112%", "0%"]
      : ["112%", "112%", "0%", "0%"];

  const enterOpacityInput = isFirst ? [0, 1] : [0, arriveStart, fadeEnd, 1];
  const enterOpacityOutput = isFirst ? [1, 1] : [0, 0, 1, 1];

  // Tuck already-landed cards slightly upward & scaled down so their top edges peek cleanly.
  const tuckStart = isFirst ? 0 : arriveEnd;
  const targetScale = isLast ? 1 : Math.max(0.86, 1 - behindCount * 0.042);
  const targetTuckY = isLast ? 0 : -behindCount * 16;
  const targetVeil = isLast ? 0 : Math.min(0.14, behindCount * 0.055);

  const tuckInput = isFirst || isLast ? [0, 1] : [0, tuckStart, 1];
  const tuckScaleOutput =
    isFirst || isLast ? [1, targetScale] : [1, 1, targetScale];
  const tuckYOutput =
    isFirst || isLast ? [0, targetTuckY] : [0, 0, targetTuckY];
  const veilOutput =
    isFirst || isLast ? [0, targetVeil] : [0, 0, targetVeil];

  const enterY = useTransform(progress, enterYInput, enterYOutput);
  const enterOpacity = useTransform(progress, enterOpacityInput, enterOpacityOutput);
  const scale = useTransform(progress, tuckInput, tuckScaleOutput);
  const tuckY = useTransform(progress, tuckInput, tuckYOutput);
  const veilOpacity = useTransform(progress, tuckInput, veilOutput);

  const handleCardClick = (e) => {
    if (e.target.closest("a, button")) return;
    onInspect(index);
  };

  return (
    <motion.div
      className="stack-deck-layer"
      style={{
        zIndex: index + 1,
        y: enterY,
        opacity: enterOpacity,
        willChange: "transform, opacity",
      }}
    >
      <motion.article
        onClick={handleCardClick}
        className={`stack-card ${isDarkCard ? "stack-card--dark" : "stack-card--light"}`}
        aria-label={`${index + 1} of ${total}: ${project.title}`}
        style={{
          y: tuckY,
          scale,
          transformOrigin: "top center",
          willChange: "transform",
        }}
      >
        {!isLast && (
          <motion.div
            aria-hidden="true"
            className="stack-card-veil"
            style={{ opacity: veilOpacity }}
          />
        )}
        <DeckCardContent
          project={project}
          index={index}
          total={total}
          onInspect={onInspect}
        />
      </motion.article>
    </motion.div>
  );
}

export default function Projects({
  projects = [],
  user,
  loading,
  copy = {},
  previewToken,
}) {
  const runwayRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(null);
  const [visibleCardIndex, setVisibleCardIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 10%", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (projects.length <= 1) return;
    const idx = Math.min(
      projects.length - 1,
      Math.max(0, Math.round(latest * (projects.length - 1)))
    );
    setVisibleCardIndex((prev) => (prev === idx ? prev : idx));
  });

  const scrollToCard = (targetIdx) => {
    const el = runwayRef.current;
    if (!el || projects.length <= 1) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const startOffset = window.innerHeight * 0.1;
    const startScroll = docTop - startOffset;
    const endScroll = docTop + el.offsetHeight - window.innerHeight;
    const ratio = targetIdx / (projects.length - 1);
    const destination = startScroll + (endScroll - startScroll) * ratio;

    if (window.__lenis) {
      window.__lenis.scrollTo(destination, { duration: 0.95 });
    } else {
      window.scrollTo({ top: destination, behavior: "smooth" });
    }
  };

  const activeProject =
    activeIndex !== null && projects[activeIndex] ? projects[activeIndex] : null;

  const usePinnedDeck = !prefersReducedMotion && projects.length > 1;

  return (
    <section id="projects" className="studio-section project-section">
      <div className="studio-container">
        <div className="studio-section-heading">
          <div>
            <p className="studio-eyebrow">01 / Selected work</p>
            <h2>
              {copy.projectsTitle} <em>{copy.projectsAccent}</em>
            </h2>
          </div>
          <p>{copy.projectsIntro}</p>
        </div>

        {loading && !projects.length ? (
          <div className="project-skeleton" aria-label="Loading project">
            <div />
            <span />
            <span />
          </div>
        ) : usePinnedDeck ? (
          <div
            ref={runwayRef}
            className="project-pin-runway"
            style={{ "--card-count": projects.length }}
          >
            <div className="project-pin-viewport">
              <div className="project-pin-stage">
                {projects.map((project, index) => (
                  <PinnedDeckCard
                    key={project._id || project.id || index}
                    project={project}
                    index={index}
                    total={projects.length}
                    progress={scrollYProgress}
                    onInspect={setActiveIndex}
                  />
                ))}
              </div>

              <div
                className="project-stack-rail"
                aria-label="Project scroll progress"
              >
                {projects.map((project, idx) => (
                  <button
                    key={project._id || project.id || idx}
                    type="button"
                    onClick={() => scrollToCard(idx)}
                    className={`stack-rail-pill${visibleCardIndex === idx ? " is-active" : ""}`}
                    aria-label={`Jump to ${project.title}`}
                    aria-current={visibleCardIndex === idx ? "step" : undefined}
                  >
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <em>{project.title}</em>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="project-static-list">
            {projects.map((project, index) => {
              const isDarkCard = index % 2 === 1;
              return (
                <article
                  key={project._id || project.id || index}
                  onClick={(e) => {
                    if (!e.target.closest("a, button")) setActiveIndex(index);
                  }}
                  className={`stack-card ${isDarkCard ? "stack-card--dark" : "stack-card--light"}`}
                  aria-label={`${index + 1} of ${projects.length}: ${project.title}`}
                >
                  <DeckCardContent
                    project={project}
                    index={index}
                    total={projects.length}
                    onInspect={setActiveIndex}
                  />
                </article>
              );
            })}
          </div>
        )}

        {!loading && !projects.length && (
          <p className="studio-empty">
            Projects are being updated. Explore my GitHub in the meantime.
          </p>
        )}

        {user?.githubURL && (
          <a
            className="studio-text-link"
            href={user.githubURL}
            target="_blank"
            rel="noopener noreferrer"
          >
            More experiments on GitHub <ArrowUpRight size={17} />
          </a>
        )}
      </div>

      <ProjectDetailModal
        project={activeProject}
        index={activeIndex ?? 0}
        total={projects.length}
        previewToken={previewToken}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={setActiveIndex}
      />
    </section>
  );
}
