import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import './ExpandableFeaturedProjects.css';

export function ExpandableFeaturedProjects({ projects }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const selectedProject = selectedIndex === null ? null : projects[selectedIndex];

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

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedIndex(null);
      if (event.key === 'ArrowRight') setSelectedIndex((current) => (current + 1) % projects.length);
      if (event.key === 'ArrowLeft') setSelectedIndex((current) => (current - 1 + projects.length) % projects.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, projects.length]);

  const moveSelection = (event, direction) => {
    event.stopPropagation();
    setSelectedIndex((current) => (current + direction + projects.length) % projects.length);
  };

  return <section className="home-featured section-pad home-featured-static expandable-featured-section" id="projects" aria-labelledby="home-featured-title">
    <div className="home-featured-heading"><span>Selected work · Techno Plus Associates</span><h2 id="home-featured-title">Featured Projects</h2></div>
    {projects.length > 0 && <div className={`expandable-featured-gallery${isMobile ? ' is-mobile' : ''}`} onMouseLeave={() => setHoveredIndex(null)}>
      {projects.map((project, index) => {
        const image = project.coverImage || project.heroImage;
        const isActive = hoveredIndex === index;
        return <motion.button
          className={`expandable-featured-item${isActive ? ' is-active' : ''}`}
          key={project.id || project.slug || index}
          type="button"
          aria-label={`View ${project.title}`}
          style={isMobile ? { flex: '0 0 82vw' } : { flex: 1 }}
          animate={isDesktop ? { flex: hoveredIndex === null ? 1 : isActive ? 2.25 : .72 } : undefined}
          transition={isDesktop ? { duration: .48, ease: [.22, .7, .2, 1] } : undefined}
          onMouseEnter={() => isDesktop && setHoveredIndex(index)}
          onFocus={() => isDesktop && setHoveredIndex(index)}
          onClick={() => setSelectedIndex(index)}
        >
          <img src={image} alt={`${project.title} architecture project`} loading={index < 2 ? 'eager' : 'lazy'} decoding="async"/>
          <span className="expandable-featured-shade"/>
          <span className="expandable-featured-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="expandable-featured-caption"><strong>{project.title}</strong><small>{[project.location, project.category, project.year].filter(Boolean).join(' · ')}</small></span>
          <span className="expandable-featured-open" aria-hidden="true"><ArrowUpRight size={18}/></span>
        </motion.button>;
      })}
    </div>}
    <div className="home-featured-footer"><Link to="/projects">All projects <ArrowRight size={15}/></Link></div>

    <AnimatePresence>
      {selectedProject && <motion.div
        className="expandable-featured-lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={`${selectedProject.title} project image`}
        initial={isDesktop ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        exit={isDesktop ? { opacity: 0 } : undefined}
        onClick={() => setSelectedIndex(null)}
      >
        <button className="expandable-featured-close" type="button" aria-label="Close image viewer" onClick={() => setSelectedIndex(null)}><X size={25}/></button>
        {projects.length > 1 && <button className="expandable-featured-prev" type="button" aria-label="Previous project" onClick={(event) => moveSelection(event, -1)}><ChevronLeft size={29}/></button>}
        <motion.div className="expandable-featured-lightbox-content" onClick={(event) => event.stopPropagation()}>
          <motion.img
            key={selectedIndex}
            src={selectedProject.coverImage || selectedProject.heroImage}
            alt={`${selectedProject.title} architecture project`}
            initial={isDesktop ? { opacity: 0, scale: .98 } : false}
            animate={{ opacity: 1, scale: 1 }}
            exit={isDesktop ? { opacity: 0, scale: .98 } : undefined}
            transition={isDesktop ? { duration: .24 } : { duration: 0 }}
          />
          <div className="expandable-featured-lightbox-caption">
            <span><strong>{selectedProject.title}</strong><small>{[selectedProject.location, selectedProject.category, selectedProject.year].filter(Boolean).join(' · ')}</small></span>
            <Link to={`/projects/${selectedProject.slug}`}>View project <ArrowUpRight size={15}/></Link>
          </div>
        </motion.div>
        {projects.length > 1 && <button className="expandable-featured-next" type="button" aria-label="Next project" onClick={(event) => moveSelection(event, 1)}><ChevronRight size={29}/></button>}
        <span className="expandable-featured-counter">{selectedIndex + 1} / {projects.length}</span>
      </motion.div>}
    </AnimatePresence>
  </section>;
}
