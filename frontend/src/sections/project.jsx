import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Github, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

function StackingProjectCard({
  project,
  index,
  total,
  progress,
  previewToken,
}) {
  const prefersReducedMotion = useReducedMotion();
  const id = project._id || project.id;
  const detailsURL = `/project/${id}${previewToken ? `#preview=${previewToken}` : ""}`;
  const tech = (
    Array.isArray(project.technologies)
      ? project.technologies
      : String(project.technologies || "").split(",")
  )
    .map((t) => t.trim())
    .filter(Boolean);
  const live = /^https?:\/\//.test(project.projectLink || "");

  const isLast = index === total - 1;
  const rangeStart = total > 1 ? index / total : 0;
  const targetScale = 1 - (total - 1 - index) * 0.042;

  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const opacity = useTransform(
    progress,
    [rangeStart, Math.min(1, rangeStart + 0.45)],
    [1, isLast ? 1 : 0.9]
  );

  return (
    <div
      className={`stack-card-slot${isLast ? " is-last" : ""}`}
      style={{
        "--stack-index": index,
        zIndex: index + 1,
      }}
    >
      <motion.article
        className="studio-project-card project-featured stack-card"
        aria-label={`${index + 1} of ${total}: ${project.title}`}
        style={
          prefersReducedMotion
            ? undefined
            : {
                scale,
                opacity,
                transformOrigin: "top center",
                willChange: "transform, opacity",
              }
        }
      >
        <Link
          to={detailsURL}
          className="project-preview"
          aria-label={`Explore ${project.title}`}
        >
          <div className="preview-chrome">
            <span className="preview-dots">
              <i />
              <i />
              <i />
            </span>
            <span>{project.title}</span>
            <ArrowUpRight size={14} />
          </div>
          <div className="project-image-wrap">
            {project.projectBanner?.url ? (
              <img
                src={project.projectBanner.url}
                alt={`${project.title} application preview`}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.visibility = "hidden";
                }}
              />
            ) : (
              <span className="preview-unavailable">{project.title}</span>
            )}
          </div>
        </Link>

        <div className="project-card-copy">
          <div className="project-meta">
            <span>{project.stack || "Software project"}</span>
            <span>{String(index + 1).padStart(2, "0")}</span>
          </div>
          <h3>
            <Link to={detailsURL}>
              {project.title}
              <ArrowUpRight size={21} />
            </Link>
          </h3>
          <p className="project-summary">
            {String(project.description || "").split(/(?<=[.!?])\s+/)[0]}
          </p>
          <div className="project-technologies">
            {tech.slice(0, 5).map((t) => (
              <span key={t}>{t}</span>
            ))}
            {tech.length > 5 && (
              <span title={tech.slice(5).join(", ")}>
                +{tech.length - 5}
              </span>
            )}
          </div>
          <div className="project-links">
            <Link to={detailsURL}>
              Case study <ArrowRight size={15} />
            </Link>
            <div>
              {project.gitRepoLink && (
                <a
                  href={project.gitRepoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} source code`}
                >
                  <Github size={16} /> GitHub
                </a>
              )}
              {live && (
                <a
                  href={project.projectLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} live demo`}
                >
                  Live demo <ArrowUpRight size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.article>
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
  const stackRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start 12%", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.35,
  });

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

        <div ref={stackRef} className="project-stack-runway">
          {loading && !projects.length ? (
            <div className="project-skeleton" aria-label="Loading project">
              <div />
              <span />
              <span />
            </div>
          ) : (
            projects.map((project, index) => (
              <StackingProjectCard
                key={project._id || project.id || index}
                project={project}
                index={index}
                total={projects.length}
                progress={smoothProgress}
                previewToken={previewToken}
              />
            ))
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
    </section>
  );
}
