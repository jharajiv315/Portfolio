import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  FileText,
} from "lucide-react";
import { SiLeetcode } from "react-icons/si";
const portraitURL = (url, width) => url?.includes('res.cloudinary.com/') && url.includes('/image/upload/')
  ? url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`) : url;

export default function Hero({
  user,
  projectCount = 0,
  copy = {},
  sections = {},
}) {
  const name = user?.fullName || "Rajiv Jha";
  const resume = user?.resume?.url;
  const linkedIn = user?.linkedinURL || user?.linkedInURL;
  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  const copyY = useTransform(smoothProgress, [0, 1], [0, -44]);
  const copyOpacity = useTransform(smoothProgress, [0, 0.78, 1], [1, 0.55, 0.15]);
  const copyScale = useTransform(smoothProgress, [0, 1], [1, 0.97]);

  const visualY = useTransform(smoothProgress, [0, 1], [0, -72]);
  const visualScale = useTransform(smoothProgress, [0, 1], [1, 1.025]);

  return (
    <section ref={heroRef} id="home" className="studio-hero studio-container">
      <motion.div
        className="hero-copy"
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: copyY,
                opacity: copyOpacity,
                scale: copyScale,
                willChange: "transform, opacity",
              }
        }
      >
        <p className="studio-eyebrow">
          <span className="status-dot" />
          {copy.heroEyebrow}
        </p>
        <h1>
          {copy.heroLine1}
          <br />
          {copy.heroLine2}
          <br />
          <span className="hero-name">
            {copy.heroNameTemplate?.replace("{name}", name)}
          </span>
        </h1>
        <p className="hero-description">
          {user?.aboutMe ||
            "Full-stack developer and computer science student exploring AI, data, and the systems behind useful software."}
        </p>
        <p className="hero-support">{copy.heroSupport}</p>
        <div className="studio-actions">
          {sections.projects !== false && (
            <a
              href={
                sections.projects !== false
                  ? "#projects"
                  : user?.githubURL || "https://github.com/jharajiv315"
              }
              className="studio-button"
            >
              {copy.heroPrimaryLabel} <ArrowDown size={17} />
            </a>
          )}
          <a
            href={
              resume ||
              (sections.contact !== false
                ? "#contact"
                : user?.email
                  ? `mailto:${user.email}`
                  : user?.githubURL)
            }
            target={resume ? "_blank" : undefined}
            rel={resume ? "noopener noreferrer" : undefined}
            className="studio-button studio-button-outline"
          >
            <FileText size={17} />
            {resume ? copy.heroResumeLabel : "Get in touch"}
          </a>
        </div>
        <div className="hero-socials flex-wrap">
          <span>Find me online</span>
          {user?.githubURL && (
            <>
              <a
                href={user.githubURL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rajiv on GitHub"
              >
                <Github size={19} />
              </a>
            </>
          )}
          {user?.leetcodeURL && (
            <>
              <a
                href={user.leetcodeURL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rajiv on LeetCode"
                title="LeetCode"
              >
                <SiLeetcode size={19} />
              </a>
            </>
          )}
          {linkedIn && (
            <a
              href={linkedIn}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Rajiv on LinkedIn"
            >
              <Linkedin size={19} />
            </a>
          )}
          {user?.email && (
            <a href={`mailto:${user.email}`} aria-label="Email Rajiv">
              <Mail size={19} />
            </a>
          )}
        </div>
      </motion.div>
      <motion.div
        className="hero-visual"
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: visualY,
                scale: visualScale,
                willChange: "transform",
              }
        }
      >
        <div className="portrait-label">
          <span>{copy.portraitLabel}</span>
          <ArrowUpRight size={18} />
        </div>
        <div className="portrait-frame">
          <img
            src={portraitURL(user?.avatar?.url, 900) || '/logo.png'}
            srcSet={user?.avatar?.url?.includes('res.cloudinary.com/') ? `${portraitURL(user.avatar.url, 480)} 480w, ${portraitURL(user.avatar.url, 900)} 900w` : undefined}
            sizes="(max-width: 767px) 90vw, 440px"
            decoding="async"
            alt={`${name}, software developer`}
            fetchPriority="high"
          />
        </div>
        <div className="portrait-caption">
          <div>
            <strong>{copy.portraitCaption}</strong>
            <span>{copy.portraitSubcaption}</span>
          </div>
          <span className="portrait-mark">RJ.</span>
        </div>
      </motion.div>
      <div className="hero-bottom">
        <span>{copy.heroFooter}</span>
        {sections.projects !== false && (
          <a href="#projects">
            Selected work{" "}
            {projectCount > 0 && (
              <span>({String(projectCount).padStart(2, "0")})</span>
            )}{" "}
            <ArrowDown size={15} />
          </a>
        )}
      </div>
    </section>
  );
}
