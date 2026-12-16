import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  ArrowUpRight,
  Github,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Layers,
  Cpu,
} from "lucide-react";
import { Link } from "react-router-dom";

const MODAL_EASE = [0.16, 1, 0.3, 1];

export function resolveBannerFallback(project) {
  const title = String(project?.title || "").toLowerCase();
  if (title.includes("krivio")) return "/project-previews/krivio.jpg";
  if (title.includes("gitapath")) return "/project-previews/gitapath.jpg";
  if (title.includes("truva")) return "/project-previews/truva.png";
  return null;
}

export default function ProjectDetailModal({
  project,
  index,
  total,
  previewToken,
  onClose,
  onSelectIndex,
}) {
  const prefersReducedMotion = useReducedMotion();
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!project) return;

    const previousFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowLeft" && total > 1 && index > 0) {
        e.preventDefault();
        onSelectIndex(index - 1);
      } else if (e.key === "ArrowRight" && total > 1 && index < total - 1) {
        e.preventDefault();
        onSelectIndex(index + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }
    };
  }, [project, index, total, onClose, onSelectIndex]);

  const id = project?._id || project?.id;
  const detailsURL = `/project/${id}${previewToken ? `#preview=${previewToken}` : ""}`;
  const technologies = (
    Array.isArray(project?.technologies)
      ? project.technologies
      : String(project?.technologies || "").split(",")
  )
    .map((t) => t.trim())
    .filter(Boolean);

  const hasGitRepo =
    project?.gitRepoLink &&
    project.gitRepoLink.trim() !== "" &&
    !project.gitRepoLink.includes("[ADD");

  const hasLiveLink =
    project?.projectLink &&
    project.projectLink.trim() !== "" &&
    !project.projectLink.includes("[ADD");

  const fallbackSrc = resolveBannerFallback(project);
  const bannerSrc = project?.projectBanner?.url || fallbackSrc;

  const chapters = project
    ? [
        ["problem", "The problem"],
        ["contribution", "Project contribution"],
        ["decisions", "Engineering decisions"],
        ["lessons", "Lessons & takeaways"],
      ].filter(([key]) => Boolean(project.caseStudy?.[key]))
    : [];

  return (
    <AnimatePresence>
      {project && (
      <motion.div
        key="project-detail-backdrop"
        className="project-modal-backdrop"
        role="presentation"
        initial={prefersReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.24, ease: MODAL_EASE }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          key={`project-modal-${id}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="project-modal-sheet"
          data-lenis-prevent
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, y: 28, scale: 0.975 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            prefersReducedMotion
              ? undefined
              : { opacity: 0, y: 18, scale: 0.98 }
          }
          transition={{ duration: 0.34, ease: MODAL_EASE }}
        >
          {/* Sticky top bar */}
          <div className="project-modal-topbar">
            <div className="project-modal-topbar-meta">
              <span className="project-modal-index">
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
              <span className="project-modal-stack">
                {project.stack || "Software Project"}
              </span>
              {project.deployed && (
                <span className="project-modal-status">{project.deployed}</span>
              )}
            </div>

            <div className="project-modal-topbar-actions">
              <Link to={detailsURL} className="project-modal-fullpage-link">
                Full page <ArrowUpRight size={14} />
              </Link>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="project-modal-close"
                aria-label="Close project details"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Scrollable content body */}
          <div className="project-modal-body" data-lenis-prevent>
            <div className="project-modal-hero">
              <div className="project-modal-header">
                <h2 id="project-modal-title">{project.title}</h2>
                <div className="project-modal-cta-row">
                  {hasLiveLink && (
                    <a
                      href={project.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-button"
                    >
                      <ExternalLink size={15} />
                      Live demo
                    </a>
                  )}
                  {hasGitRepo && (
                    <a
                      href={project.gitRepoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-button studio-button-outline"
                    >
                      <Github size={15} />
                      Source code
                    </a>
                  )}
                </div>
              </div>

              {bannerSrc && (
                <div className="project-modal-banner">
                  <img
                    src={bannerSrc}
                    alt={`${project.title} interface preview`}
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
                </div>
              )}
            </div>

            <div className="project-modal-grid">
              <div className="project-modal-overview">
                <h3>
                  <Layers size={16} /> Overview
                </h3>
                <p>{project.description}</p>
              </div>

              {technologies.length > 0 && (
                <aside className="project-modal-tech">
                  <h3>
                    <Cpu size={16} /> Stack & Tools
                  </h3>
                  <div className="project-modal-tech-list">
                    {technologies.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </aside>
              )}
            </div>

            {chapters.length > 0 && (
              <div className="project-modal-chapters">
                {chapters.map(([key, label], chapterIdx) => {
                  const raw = String(project.caseStudy[key] || "");
                  const lines =
                    key === "decisions"
                      ? raw
                          .split("\n")
                          .map((l) => l.trim())
                          .filter(Boolean)
                      : [];
                  return (
                    <section key={key} className="project-modal-chapter">
                      <div className="project-modal-chapter-label">
                        <span>{String(chapterIdx + 1).padStart(2, "0")}</span>
                        <h4>{label}</h4>
                      </div>
                      {lines.length > 1 ? (
                        <ul>
                          {lines.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{raw}</p>
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            {project.caseStudy?.screenshots?.length > 0 && (
              <div className="project-modal-gallery">
                <h3>Screenshots</h3>
                <div className="project-modal-gallery-grid">
                  {project.caseStudy.screenshots.map((url, idx) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={url}
                        loading="lazy"
                        alt={`${project.title} screenshot ${idx + 1}`}
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom project switcher */}
          {total > 1 && (
            <div className="project-modal-footer">
              <button
                type="button"
                className="project-modal-nav-btn"
                disabled={index <= 0}
                onClick={() => onSelectIndex(index - 1)}
              >
                <ChevronLeft size={16} />
                Previous project
              </button>
              <button
                type="button"
                className="project-modal-nav-btn"
                disabled={index >= total - 1}
                onClick={() => onSelectIndex(index + 1)}
              >
                Next project
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}
