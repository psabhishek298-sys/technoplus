import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ClientLogoSection } from './components/ClientLogoSection.jsx';
import { FrostedFolderLookbook } from './components/ui/frosted-folder-lookbook.tsx';
import { CinematicList } from './components/CinematicList.jsx';
import { SiteContentProvider, useSiteContent } from './firebase/SiteContentContext.jsx';
import { SEOHead } from './components/SEOHead.jsx';
import './styles.css';
import './pages.css';
import './components/BrandLogo.css';
import './components/ClientLogos.css';
import './theme.css';
import './site-refinements.css';
import './responsive.css';
import './home-hero.css';
import './typography.css';

const AdminPage = lazy(() => import('./admin/AdminPage.jsx'));
const AboutPage = lazy(() => import('./pages.jsx').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('./pages.jsx').then((module) => ({ default: module.ContactPage })));
const ProcedurePage = lazy(() => import('./pages.jsx').then((module) => ({ default: module.ProcedurePage })));
const ProjectDetailPage = lazy(() => import('./pages.jsx').then((module) => ({ default: module.ProjectDetailPage })));
const ProjectsPage = lazy(() => import('./pages.jsx').then((module) => ({ default: module.ProjectsPage })));

function ReviewColumn({ reviews, duration, className = '' }) {
  return <div className={`reviews-column ${className}`}><div className="reviews-track" style={{ '--review-duration': `${duration}s` }}>
    {[0, 1].map(copy => <div className="reviews-track-group" key={copy} aria-hidden={copy === 1 || undefined}>{reviews.map(review => <article className="review-card" key={`${copy}-${review.id}`}>
      <div className="review-card-top"><div className="review-stars" aria-label={`${review.rating || 5} out of 5 stars`}>{'★'.repeat(review.rating || 5)}</div><span className="review-source"><b>G</b> Review</span></div>
      <blockquote>“{review.quote}”</blockquote>
      <div className="review-author"><span className="review-avatar">{review.name.charAt(0)}</span><span className="review-author-copy"><strong>{review.name}</strong><small>{review.role || review.location || 'Verified Google Review'}</small></span></div>
    </article>)}</div>)}
  </div></div>;
}

function Splash({ done }) {
  return <div className="splash" role="status" aria-label="Loading Techno Plus">
    <div className="splash-top"><span>Malappuram · Kerala</span><span>Est. 1990</span></div>
    <div className="splash-center"><img className="splash-logo" src="/techno-logo.svg" alt="Techno+ Associates"/></div>
    <div className="splash-bottom"><span>Spaces for a better tomorrow</span><div className="load-track"><i/></div><span>Loading</span></div>
    <button className="skip" onClick={done}>Skip intro <ArrowRight size={15}/></button>
  </div>;
}

function Header({ loading }) {
  const { pathname } = useLocation();
  const { procedurePublished, sitePagesLoaded } = useSiteContent();
  useEffect(() => {
    document.body.classList.toggle('on-projects', pathname === '/projects');
    return () => document.body.classList.remove('on-projects');
  }, [pathname]);
  if (pathname === '/admin') return null;
  const logoSource = `/techno-logo.svg?animation=${loading ? 'loading' : 'hero'}-${encodeURIComponent(pathname)}`;
  const lightHeader = pathname === '/' || (pathname.startsWith('/projects/') && pathname !== '/projects');
  const whiteLogo = pathname === '/about' || pathname === '/procedure' || pathname.startsWith('/projects/');
  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Projects', to: '/projects' },
    { label: 'About', to: '/about' },
    ...(procedurePublished || !sitePagesLoaded ? [{ label: 'Our Process', to: '/procedure' }] : []),
    { label: 'Contact', to: '/contact' },
  ];
  return <header className={`header ${lightHeader ? 'header-light' : ''} ${whiteLogo ? 'header-logo-white' : ''} ${pathname === '/' ? 'home-header' : ''} ${pathname === '/contact' ? 'contact-header' : ''}`}>
    <Link to="/" className="wordmark" aria-label="Techno Plus Associates main page"><img key={logoSource} className="brand-logo" src={logoSource} alt="Techno+ Associates"/></Link>
    <nav className="primary-nav" aria-label="Main navigation">
      <ul className="primary-nav-list">{navItems.map(({ label, to }) => {
        const active = pathname === to || (to === '/projects' && pathname.startsWith('/projects/'));
        return <li key={to}><NavLink to={to} end={to === '/'} className={`primary-nav-link${active ? ' is-active' : ''}`}>{label}</NavLink></li>;
      })}</ul>
    </nav>
  </header>;
}

function Hero() {
  return <section className="home-hero" id="home" aria-labelledby="home-hero-title">
    <div className="home-hero-inner">
      <div className="home-hero-copy">
        <h1 id="home-hero-title">Technoplus<br/><span className="home-hero-heading-second"><i aria-hidden="true">✳</i> Associates</span></h1>
        <div className="home-hero-meta"><span>Architecture · Planning · Interiors</span><i/><span>Est. 1990</span></div>
      </div>
      <div className="home-hero-composition" aria-label="Selected interior architecture projects">
        <figure className="home-hero-photo home-hero-photo-back" aria-hidden="true">
          <img src="https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580245/vsodvnegla4iktumpo03.jpg" alt="" loading="lazy" decoding="async"/>
        </figure>
        <figure className="home-hero-photo home-hero-photo-main">
          <img src="https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580244/k5p8zwaefiofcwgd8yvx.jpg" alt="Double-height interior with a timber staircase" fetchPriority="high" decoding="async"/>
        </figure>
        <figure className="home-hero-photo home-hero-photo-detail">
          <img src="https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580254/pyq4wmqdhu510ecmgqww.jpg" alt="Warm dining interior with crafted timber details" loading="lazy" decoding="async"/>
        </figure>
      </div>
    </div>
    <div className="home-hero-baseline">
      <span>Techno Plus Associates</span>
      <span className="home-hero-outline">Architecture / Interiors</span>
      <span>Malappuram · Kerala</span>
    </div>
  </section>;
}

function ArchitecturalSketch() {
  const stageRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    if (!('IntersectionObserver' in window)) {
      setIsDrawing(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsDrawing(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return <div ref={stageRef} className={`sketch-stage ${isDrawing ? 'is-drawing' : ''}`}>
    <div className="sketch-artwork">
      <img className="sketch-art" src="https://res.cloudinary.com/vpi7w3h5/image/upload/v1796045452/technoplus-site-media/illustrations/t1aflrwg7hgnwtrxf7il.png" alt="Hand-drawn architectural sketch by Techno Plus Associates" loading="lazy"/>
      <span className="sketch-pencil" aria-hidden="true"/>
    </div>
    <span className="sketch-caption">A design taking shape · Techno Plus Associates</span>
  </div>;
}

function HomePage() {
  const { projects, testimonials, homeExpertise, homeExpertiseSection } = useSiteContent();
  const featured = projects.filter(p => p.featured && (p.coverImage || p.heroImage)).slice(0, 4);
  const featuredSheets = featured.map((project, index) => ({
    image: project.coverImage || project.heroImage,
    alt: `${project.title} architecture project`,
    code: String(index + 1).padStart(2, '0'),
    title: project.title,
    detail: [project.location, project.category, project.year].filter(Boolean).join(' · '),
    href: `/projects/${project.slug}`,
  }));
  const reviewColumnSize = Math.ceil(testimonials.length / 3);
  const reviewColumns = [testimonials.slice(0, reviewColumnSize), testimonials.slice(reviewColumnSize, reviewColumnSize * 2), testimonials.slice(reviewColumnSize * 2)];
  return <main><Hero/>
    <section className="intro section-pad" id="intro"><div className="intro-showcase"><div className="intro-content"><h2>Techno Plus Associates is an <em>architecture practice.</em></h2><div className="intro-aside"><p>A Practice Shaped by People and Place. Techno Plus Associates is an architecture practice established in 1990. We create functional and meaningful spaces through thoughtful design, blending creativity, context and a deep understanding of how people experience the built environment.</p><Link className="text-link" to="/about">Discover our practice <ArrowRight/></Link></div></div><div className="intro-image intro-project-image"><img src="https://res.cloudinary.com/vpi7w3h5/image/upload/v1796045359/technoplus-site-media/home/opuzd9ew5kvjcxpsxhgg.jpg" alt="Dining veranda at Govardhana Samos Resort" loading="lazy"/><span>Spaces that connect people, place and purpose.</span></div></div></section>
    <section className="home-featured-lookbook-section home-featured-static" id="projects" aria-labelledby="home-featured-title">
      <div className="home-featured-lookbook-heading"><span>Selected work · Techno Plus Associates</span><h2 id="home-featured-title">Featured Projects</h2></div>
      {featuredSheets.length > 0 && <FrostedFolderLookbook title="FEATURED PROJECTS" subtitle="Techno Plus Associates" line="Architecture · Kerala" footer="Open to explore selected work" wordmark="TECHNO+" sheets={featuredSheets} openLabel="Open project folder" closeLabel="Close project folder" tint="#c8ad7b" paper="#f3f1eb" background="#ffffff" openOnView sizeScale={1.3} height="clamp(500px, 76svh, 760px)" className="home-featured-lookbook"/>}
      <div className="home-featured-lookbook-footer"><Link to="/projects">All projects <ArrowRight size={15}/></Link></div>
    </section>
    <section className="expertise section-pad" id="expertise"><div className="expertise-top"><span className="eyebrow"><span className="eyebrow-dot"/> {homeExpertiseSection.name}</span><h2>{homeExpertiseSection.heading}</h2><p>{homeExpertiseSection.description}</p></div><CinematicList items={homeExpertise.map((item, index) => ({ ...item, id: String(item.order || index + 1).padStart(2, '0'), src: item.src || item.image, to: '/projects' }))}/></section>
    <section className="reviews section-pad" aria-labelledby="reviews-title">
      <div className="reviews-heading">
        <div className="reviews-heading-copy">
          <h2 id="reviews-title">What our clients say</h2>
          <p>Real feedback and experiences from the people who trust Techno + Associates with their spaces.</p>
        </div>
      </div>
      <div className="reviews-columns" aria-label="Client testimonials">
        <ReviewColumn reviews={reviewColumns[0]} duration={24}/>
        <ReviewColumn reviews={reviewColumns[1]} duration={28} className="reviews-column-mid"/>
        <ReviewColumn reviews={reviewColumns[2]} duration={26} className="reviews-column-last"/>
      </div>
    </section>
    <ClientLogoSection/>
    <section className="contact section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> Start a conversation</span><div className="contact-main"><Link to="/contact" className="contact-title">Let's build<br/><em>with purpose.</em><ArrowUpRight/></Link><div className="contact-sketch"><ArchitecturalSketch/></div></div><div className="contact-bottom"><span>Have a project in mind?</span><Link to="/contact">Get in touch <ArrowRight/></Link></div></section>
  </main>;
}

function SiteFooter() {
  const { pathname } = useLocation();
  const { procedurePublished, sitePagesLoaded } = useSiteContent();
  if (pathname === '/admin') return null;
  return <footer className="footer section-pad"><div className="footer-brand"><Link to="/" className="wordmark" aria-label="Techno Plus Associates main page"><img className="brand-logo" src="/techno-logo.svg" alt="Techno+ Associates"/></Link><p>Malappuram<br/>Kerala</p></div><div className="footer-links"><div><span>Explore</span><Link to="/projects">Projects</Link><Link to="/about">About us</Link>{(procedurePublished || !sitePagesLoaded) && <Link to="/procedure">Our process</Link>}<Link to="/contact">Contact</Link></div><div><span>Say hello</span><a href="tel:+919037000619">+91 9037 00 0619</a><a href="mailto:info@technoplus.in">info@technoplus.in</a></div></div><div className="footer-bottom"><span>© Techno Plus Associates</span><span>Architecture · Planning · Interiors</span><a href="#top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>Back to top ↑</a></div></footer>;
}

function ProcedureRoute() {
  const { procedurePublished, sitePagesLoaded } = useSiteContent();
  if (!sitePagesLoaded) return <div role="status" aria-label="Loading page settings" style={{ minHeight: '60vh' }}/>;
  return procedurePublished ? <ProcedurePage/> : <Navigate to="/" replace/>;
}

function NotFoundPage() {
  return <main className="subpage"><section className="page-hero not-found-hero"><div className="page-hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/>404 · Page not found</span><h1>This page<br/><em>isn't here.</em></h1><p>The address may have changed. Browse our projects or return to the main page.</p><Link className="text-link" to="/">Return to main page <ArrowRight/></Link></div></section></main>;
}

function ScrollToTop() { const { pathname, hash } = useLocation(); useLayoutEffect(() => { if (hash) { requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })); } else { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } }, [pathname, hash]); return null; }
function MotionEnhancer() {
  const { pathname } = useLocation();
  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const selectors = 'main > section:not(.home-featured-static), .page-hero-copy, .page-hero-image, .project-card, .wall-card, .stat, .tourism-list span, .story-copy, .story-image, .gallery-grid figure, .contact-detail, .expertise-list a, .reviews-rating';
    const elements = Array.from(document.querySelectorAll(selectors));
    if (pathname === '/projects') {
      elements.forEach((element) => element.classList.add('motion-reveal', 'is-visible'));
      return undefined;
    }
    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('motion-reveal', 'is-visible'));
      return undefined;
    }

    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    elements.forEach((element, index) => {
      element.classList.add('motion-reveal');
      element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);
  return null;
}
function App() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const id = window.setTimeout(() => setLoading(false), 2100); return () => window.clearTimeout(id); }, []);
  return <BrowserRouter><SiteContentProvider><ScrollToTop/><SEOHead/><MotionEnhancer/>{loading && <Splash done={() => setLoading(false)}/>}<Header loading={loading}/><Suspense fallback={<div role="status" aria-label="Loading page" style={{ minHeight: '60vh' }}/> }><Routes><Route path="/" element={<HomePage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/projects" element={<ProjectsPage/>}/><Route path="/projects/:slug" element={<ProjectDetailPage/>}/><Route path="/procedure" element={<ProcedureRoute/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="/admin" element={<AdminPage/>}/><Route path="*" element={<NotFoundPage/>}/></Routes></Suspense><SiteFooter/></SiteContentProvider></BrowserRouter>;
}

if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')).render(<App/>);
