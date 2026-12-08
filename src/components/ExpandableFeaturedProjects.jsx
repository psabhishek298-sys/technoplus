import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import './ExpandableFeaturedProjects.css';

const MotionLink = motion(Link);

export function ExpandableFeaturedProjects({ projects }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1025px)');
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  return <section className="home-featured section-pad home-featured-static expandable-featured-section" id="projects" aria-labelledby="home-featured-title">
    <div className="home-featured-heading"><h2 id="home-featured-title">Featured Projects</h2></div>
    {projects.length > 0 && <div className={`expandable-featured-gallery${isMobile ? ' is-mobile' : ''}`} onMouseLeave={() => setHoveredIndex(null)}>
      {projects.map((project, index) => {
        const image = project.coverImage || project.heroImage;
        const isActive = hoveredIndex === index;
        return <MotionLink
          className={`expandable-featured-item${isActive ? ' is-active' : ''}`}
          key={project.id || project.slug || index}
          to={`/projects/${project.slug}`}
          aria-label={`View ${project.title} project`}
          style={isMobile ? { flex: '0 0 82vw' } : { flex: 1 }}
          animate={isDesktop ? { flex: hoveredIndex === null ? 1 : isActive ? 2.25 : .72 } : undefined}
          transition={isDesktop ? { duration: .48, ease: [.22, .7, .2, 1] } : undefined}
          onMouseEnter={() => isDesktop && setHoveredIndex(index)}
          onFocus={() => isDesktop && setHoveredIndex(index)}
        >
          <img src={image} alt={`${project.title} architecture project`} loading={index < 2 ? 'eager' : 'lazy'} decoding="async"/>
          <span className="expandable-featured-shade"/>
          <span className="expandable-featured-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="expandable-featured-caption"><strong>{project.title}</strong><small>{[project.location, project.category, project.year].filter(Boolean).join(' · ')}</small></span>
          <span className="expandable-featured-open" aria-hidden="true"><ArrowUpRight size={18}/></span>
        </MotionLink>;
      })}
    </div>}
    <div className="home-featured-footer"><Link to="/projects">All projects <ArrowRight size={15}/></Link></div>

  </section>;
}
