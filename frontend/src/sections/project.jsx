import { createRef, useMemo, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Github, ArrowRight } from "lucide-react";
import ProjectDetailModal, {
  resolveBannerFallback,
} from "../components/ProjectDetailModal";

function getShortBrief(description = "") {
  const clean = String(description).replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const first = sentences[0] || "";
  if (first.length >= 130 || sentences.length === 1) {
    return first.length > 180
      ? `${first.slice(0, 177).replace(/\s+\S*$/, "")}…`
      : first;
  }
  const two = `${first} ${sentences[1]}`;
  if (two.length <= 190) return two;
  return first;
}

function CardBody({ project, index, total, onInspect }) {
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
      {/* Left Column: Softly rounded square showcase frame + project title directly below */}
      <div className="stack-card-left">
        <button
          type="button"
          className="stack-thumb-trigger"
          onClick={() => onInspect(index)}
          aria-label={`Inspect ${project.title} details`}
        >
          <div className="stack-thumb-frame">
            <div className="stack-thumb-screen">
              {bannerSrc ? (
                <img
                  src={bannerSrc}
                  alt={`${project.title} application preview`}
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
            </div>
          </div>
        </button>

        <h3 className="stack-card-title">
          <button
            type="button"
            onClick={() => onInspect(index)}
            aria-label={`Open full details for ${project.title}`}
          >
            <span>{project.title}</span>
            <ArrowUpRight size={20} className="stack-title-arrow" />
          </button>
        </h3>
      </div>

      {/* Right Column: Short concise brief + stack tags + actions */}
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

function CoveredStackCard({
  project,
  index,
  total,
  slotRef,
  nextRef,
  onInspect,
}) {
  const prefersReducedMotion = useReducedMotion();
  const isDarkCard = index % 2 === 1;
  const targetScale = Math.max(0.9, 1 - (total - 1 - index) * 0.042);

  // Track the incoming NEXT card as it scrolls up to cover this card.
  const { scrollYProgress } = useScroll({
    target: nextRef,
    offset: ["start 90%", "start 26%"],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const veilOpacity = useTransform(scrollYProgress, [0, 1], [0, 0.12]);

  const handleCardClick = (e) => {
    if (e.target.closest("a, button")) return;
    onInspect(index);
  };

  return (
    <div
      ref={slotRef}
      className="stack-card-slot"
      style={{
        "--stack-index": index,
        zIndex: index + 1,
      }}
    >
      <motion.article
        onClick={handleCardClick}
        className={`stack-card ${isDarkCard ? "stack-card--dark" : "stack-card--light"}`}
        aria-label={`${index + 1} of ${total}: ${project.title}`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                scale,
                transformOrigin: "top center",
                willChange: "transform",
              }
        }
      >
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="stack-card-veil"
            style={{ opacity: veilOpacity }}
          />
        )}
        <CardBody
          project={project}
          index={index}
          total={total}
          onInspect={onInspect}
        />
      </motion.article>
    </div>
  );
}

function LastStackCard({ project, index, total, slotRef, onInspect }) {
  const isDarkCard = index % 2 === 1;

  const handleCardClick = (e) => {
    if (e.target.closest("a, button")) return;
    onInspect(index);
  };

  return (
    <div
      ref={slotRef}
      className="stack-card-slot is-last"
      style={{
        "--stack-index": index,
        zIndex: index + 1,
      }}
    >
      <article
        onClick={handleCardClick}
        className={`stack-card ${isDarkCard ? "stack-card--dark" : "stack-card--light"}`}
        aria-label={`${index + 1} of ${total}: ${project.title}`}
      >
        <CardBody
          project={project}
          index={index}
          total={total}
          onInspect={onInspect}
        />
      </article>
    </div>
  );
}

export default function Projects({
  projects = [],
  user,
  loading,
  copy = {},
  previewToken,
}) {
  const [activeIndex, setActiveIndex] = useState(null);
  const slotRefs = useMemo(
    () => projects.map(() => createRef()),
    [projects]
  );

  const activeProject =
    activeIndex !== null && projects[activeIndex] ? projects[activeIndex] : null;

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

        <div className="project-stack-runway">
          {loading && !projects.length ? (
            <div className="project-skeleton" aria-label="Loading project">
              <div />
              <span />
              <span />
            </div>
          ) : (
            projects.map((project, index) =>
              index < projects.length - 1 ? (
                <CoveredStackCard
                  key={project._id || project.id || index}
                  project={project}
                  index={index}
                  total={projects.length}
                  slotRef={slotRefs[index]}
                  nextRef={slotRefs[index + 1]}
                  onInspect={setActiveIndex}
                />
              ) : (
                <LastStackCard
                  key={project._id || project.id || index}
                  project={project}
                  index={index}
                  total={projects.length}
                  slotRef={slotRefs[index]}
                  onInspect={setActiveIndex}
                />
              )
            )
          )}
        </div>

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
