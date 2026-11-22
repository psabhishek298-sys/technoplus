import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Building2, ChevronLeft, ChevronRight, House, Hotel, Landmark, Mail, MapPin, MessageCircle, MessageSquare, Phone, Trees, UserRound, X, ZoomIn, ZoomOut } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatedStat } from './components/AnimatedStat.jsx';
import { ClientLogoSection } from './components/ClientLogoSection.jsx';
import { CinematicList } from './components/CinematicList.jsx';
import { useSiteContent } from './firebase/SiteContentContext.jsx';
import { firebaseReady } from './firebase/client.js';
import { submitInquiry } from './firebase/content.js';
import './projects.css';

gsap.registerPlugin(ScrollTrigger);

function PageHero({ kicker, title, accent, description, image, backgroundImage, imageAlt, className = '' }) {
  const backgroundStyle = backgroundImage ? { backgroundImage: `linear-gradient(90deg, rgba(20, 20, 19, .76), rgba(20, 20, 19, .32)), url("${backgroundImage}")` } : undefined;
  return <section className={`page-hero ${className}`} style={backgroundStyle}><div className="page-hero-copy"><span className="eyebrow"><span className="eyebrow-dot"/>{kicker}</span><h1>{title}<br/><em>{accent}</em></h1>{description && <p>{description}</p>}</div>{image && <div className="page-hero-image"><img src={image} alt={imageAlt || `${title} ${accent} architecture`} fetchPriority="high"/></div>}</section>;
}

export function ProjectsPage() {
  const { projects, categories } = useSiteContent();
  const [activeCategory, setActiveCategory] = useState('all');
  const publishedCategories = useMemo(() => categories.filter((category) => category.published !== false), [categories]);
  useEffect(() => {
    if (activeCategory !== 'all' && !publishedCategories.some((category) => category.slug === activeCategory)) {
      setActiveCategory('all');
    }
  }, [activeCategory, publishedCategories]);
  const visibleProjects = activeCategory === 'all'
    ? projects
    : projects.filter((project) => project.category?.trim().toLowerCase() === publishedCategories.find((category) => category.slug === activeCategory)?.name?.trim().toLowerCase());
  return <main className="subpage work-index">
    <section className="projects-index-hero section-pad" aria-labelledby="projects-index-title">
      <div className="projects-index-heading">
        <span className="eyebrow"><span className="eyebrow-dot"/> Techno Plus Associates · Selected work</span>
        <h1 id="projects-index-title">Spaces shaped<br/><em>with purpose.</em></h1>
        <p>Explore homes, destinations and spaces designed around people and place.</p>
      </div>
      <div className="projects-index-count" aria-live="polite"><strong>{String(visibleProjects.length).padStart(2, '0')}</strong><span>projects shown</span></div>
    </section>
    <section className="projects-filter-scene" aria-label="Filter projects by category">
      <div className="projects-filter-row" role="group" aria-label="Project categories">
        <button type="button" className={`filter-chip${activeCategory === 'all' ? ' selected' : ''}`} aria-pressed={activeCategory === 'all'} onClick={() => setActiveCategory('all')}>All works</button>
        {publishedCategories.map((category) => <button type="button" className={`filter-chip${activeCategory === category.slug ? ' selected' : ''}`} key={category.id || category.slug} aria-pressed={activeCategory === category.slug} onClick={() => setActiveCategory(category.slug)}>{category.name}</button>)}
      </div>
    </section>
    <section className="project-wall section-pad" id="project-wall" aria-label={`${visibleProjects.length} projects`}>
      {visibleProjects.length ? <div className="project-wall-grid">{visibleProjects.map((p, i) => <Link className="wall-card" to={`/projects/${p.slug}`} key={p.id}>
        <img className="wall-card-photo" src={p.coverImage || p.heroImage} alt={p.title} loading={i < 6 ? 'eager' : 'lazy'}/>
        <span className="wall-card-caption"><strong>{p.title}</strong><small>{p.location}{p.year ? ` · ${p.year}` : ''}</small></span>
      </Link>)}</div> : <p className="projects-empty-state">No projects are currently listed in this category.</p>}
    </section>
  </main>;
}
export function ProjectDetailPage() {
  const { slug } = useParams();
  const { projects } = useSiteContent();
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [lightboxZoom, setLightboxZoom] = useState(1);
  const project = projects.find(p => p.slug === slug);
  const gallery = project ? (project.gallery?.length ? project.gallery : [project.heroImage, project.coverImage].filter(Boolean)) : [];
  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowRight') setLightboxIndex(index => (index + 1) % gallery.length);
      if (event.key === 'ArrowLeft') setLightboxIndex(index => (index - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, gallery.length]);
  useEffect(() => setLightboxZoom(1), [lightboxIndex]);
  const changeLightboxImage = (direction) => setLightboxIndex(index => (index + direction + gallery.length) % gallery.length);
  if (!project) return <main className="subpage"><PageHero kicker="Project" title="Project" accent="not found."/><section className="section-pad subpage-section"><Link className="text-link" to="/projects"><ArrowLeft/> Back to all projects</Link></section></main>;
  return <main className="subpage project-detail"><section className="detail-hero" style={{backgroundImage:`linear-gradient(0deg,rgba(0, 0, 0, .55),transparent 66%),url("${project.heroImage || project.coverImage}")`}}><Link className="back-link" to="/projects"><ArrowLeft/> All projects</Link><div className="detail-title"><span className="eyebrow"><span className="eyebrow-dot"/>{project.category} · {project.year || 'Techno Plus project'}</span><h1>{project.title}</h1><span className="detail-location"><MapPin size={15}/>{project.location}</span></div></section>
    <section className="detail-intro section-pad"><div><span className="eyebrow"><span className="eyebrow-dot"/> Project overview</span><h2>{project.tagline}</h2></div><div><p>{project.description}</p>{project.concept && <p>{project.concept}</p>}<div className="detail-facts">{project.area && <span><small>Area</small>{project.area}</span>}{project.status && <span><small>Status</small>{project.status}</span>}{project.year && <span><small>Year</small>{project.year}</span>}</div></div></section>
    {project.materials?.length > 0 && <section className="detail-materials section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> Materials & approach</span><div>{project.materials.map(m => <span key={m}>{m}</span>)}</div></section>}
    <section className="detail-gallery section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> Project gallery · select an image to enlarge</span><div className="gallery-grid">{gallery.map((src,i) => <button className="gallery-image-button" type="button" key={`${src}-${i}`} onClick={() => setLightboxIndex(i)} aria-label={`View ${project.title} image ${i+1} full screen`}><img src={src} alt={`${project.title} view ${i+1}`} loading="lazy"/><span className="gallery-image-hint">View full image</span></button>)}</div></section>
    {lightboxIndex !== null && <div className="project-lightbox" role="dialog" aria-modal="true" aria-label={`${project.title} photo viewer`} onClick={() => setLightboxIndex(null)}><div className="project-lightbox-toolbar" onClick={event => event.stopPropagation()}><span>{project.title} <small>{lightboxIndex + 1} / {gallery.length}</small></span><div><button type="button" aria-label="Zoom out" onClick={() => setLightboxZoom(zoom => Math.max(1, zoom - .5))} disabled={lightboxZoom <= 1}><ZoomOut/></button><button type="button" aria-label="Zoom in" onClick={() => setLightboxZoom(zoom => Math.min(3, zoom + .5))} disabled={lightboxZoom >= 3}><ZoomIn/></button><button type="button" aria-label="Close image viewer" onClick={() => setLightboxIndex(null)}><X/></button></div></div><button className="project-lightbox-arrow project-lightbox-previous" type="button" aria-label="Previous image" onClick={event => { event.stopPropagation(); changeLightboxImage(-1); }}><ChevronLeft/></button><div className="project-lightbox-stage" onClick={event => event.stopPropagation()} onWheel={event => { if (event.deltaY) setLightboxZoom(zoom => Math.max(1, Math.min(3, zoom + (event.deltaY < 0 ? .2 : -.2)))); }}><img src={gallery[lightboxIndex]} alt={`${project.title} full-size view ${lightboxIndex + 1}`} style={{ transform: `scale(${lightboxZoom})` }} onDoubleClick={() => setLightboxZoom(zoom => zoom === 1 ? 2 : 1)}/></div><button className="project-lightbox-arrow project-lightbox-next" type="button" aria-label="Next image" onClick={event => { event.stopPropagation(); changeLightboxImage(1); }}><ChevronRight/></button><span className="project-lightbox-help">Use + / − to zoom · Esc to close · arrow keys to browse</span></div>}
    <section className="next-step section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> Have a project in mind?</span><Link to="/contact" className="contact-title">Let's talk<ArrowUpRight/></Link><Link className="text-link" to="/projects">Back to all projects <ArrowRight/></Link></section></main>;
}

export function AboutPage() {
  const { aboutTourism, aboutHero } = useSiteContent();
  return <main className="subpage"><PageHero kicker="About Techno Plus" title="We design" accent="with purpose." description="Techno Plus Associates is an architecture practice established in 1990, creating thoughtful spaces that bring people, place and nature together." backgroundImage={aboutHero.backgroundImage} className="about-page-hero"/>
    <section className="story-section section-pad" id="story"><div className="story-copy"><span className="eyebrow"><span className="eyebrow-dot"/> Our story</span><h2>An enduring practice.<br/>An evolving perspective.</h2><p>Techno Plus Associates was founded by Mr. Vijayakumar in 1990, with a commitment to thoughtful design and meaningful architecture. Over the decades, the practice has grown through a diverse range of residential, commercial, institutional and hospitality projects, building a strong foundation of experience and professional expertise.</p><p>Aravind, Principal Architect, joined the practice in 2017, bringing a contemporary perspective and a fresh approach to design. His vision further expanded the practice’s approach, bringing architecture, interiors and landscape together as an integrated design process.</p><p>Building on the experience and values established over the years, the practice continues to evolve through creative thinking, collaborative design and a deep understanding of people, place and purpose.</p></div><figure className="story-image story-image-gallery"><img src="/photos/kerala-entry-courtyard.png" alt="Stone entry steps and planted courtyard at a home" loading="lazy"/><img src="/photos/kerala-garden-courtyard.png" alt="Shaded garden courtyard beneath a timber roof" loading="lazy"/><img src="/photos/kerala-home-exterior.png" alt="Home exterior surrounded by tropical planting" loading="lazy"/><figcaption>Residential architecture · Home and landscape</figcaption></figure></section>
    <section className="stats section-pad about-stats"><div className="stats-intro"><span className="eyebrow"><span className="eyebrow-dot"/> Our impact in numbers</span><h2>Experience<br/><em>built over time.</em></h2><p>From homes and workplaces to destinations across Kerala.</p></div><div className="stats-list"><AnimatedStat value={35} label="Years of practice"/><AnimatedStat value={300} label="Built projects"/><AnimatedStat value={15} label="Years empanelled with Kerala Tourism"/><AnimatedStat value={15} label="Tourism destination projects"/></div></section>
    <section className="tourism-section section-pad"><div><span className="eyebrow"><span className="eyebrow-dot"/> Kerala Tourism</span><h2>Shaping destinations.<br/><em>Creating experiences.</em></h2><p>With over ten years as an empanelled architectural practice with Kerala Tourism, Techno Plus Associates has contributed to more than 15 tourism destination projects across Kerala, shaping places that celebrate their surroundings and create meaningful visitor experiences.</p></div><CinematicList className="cinematic-list--tourism" items={aboutTourism.map((item, index) => ({ ...item, id: String(item.order || index + 1).padStart(2, '0'), title: item.name || item.title, alt: item.name || item.title, to: '/projects' }))}/></section>
    <ClientLogoSection/>
  </main>;
}

const phases = [
  { n:'01', title:'Discover', subtitle:'Understanding the client, site and requirements.', desc:'We begin by understanding the project’s context, studying the site, its surroundings and applicable regulations. Through conversations, we explore the client’s lifestyle, aspirations and priorities.', points:['Site, topographic and climatic analysis','Client requirements and spatial brief','Zoning, FAR and regulatory feasibility','Initial budget and project timeline'], image:'https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580240/chjxzfmpkhudnndckhtx.jpg' },
  { n:'02', title:'Conceptualise', subtitle:'Translating ideas into design directions.', desc:'With a clear understanding of the brief, we explore design possibilities through concepts, spatial arrangements and architectural expressions. Each direction is developed in response to the site’s character and the client’s aspirations.', points:['Concept development and design direction','Space planning and functional layouts','Initial architectural forms and massing','Concept presentations and client discussions'], image:'https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580241/zkhf7ugma7nujldq5ikw.jpg' },
  { n:'03', title:'Develop', subtitle:'Refining the design into a coordinated proposal.', desc:'Once the concept is established, we develop the design through detailed planning, material selection and coordination of architectural and engineering requirements.', points:['Detailed plans, elevations and sections','Material and finish selection','Structural and services coordination','3D visualisation and design refinement'], image:'/photos/unnamed.jpg' },
  { n:'04', title:'Document', subtitle:'Preparing the design for execution.', desc:'We translate the developed design into comprehensive technical documentation, providing the information required for approvals, estimation and construction.', points:['Detailed architectural working drawings','Technical specifications and material details','BOQ and tender documentation','Statutory and approval drawings'], image:'https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580241/g7oxt5xavrrisnybcqzc.jpg' },
  { n:'05', title:'Deliver', subtitle:'Bringing the design to life.', desc:'We remain involved through the execution stage, coordinating with consultants and contractors, reviewing site progress and addressing design requirements to help translate the drawings into the intended built outcome.', points:['Site coordination and design clarifications','Periodic site inspections and reviews','Material and detailing coordination','Design intent and quality review'], image:'https://res.cloudinary.com/vpi7w3h5/image/upload/f_auto,q_auto/v1792580237/khbalbstc0d58alb7fwr.jpg' },
];

export function ProcedurePage() {
  const phaseListRef = useRef(null);
  const phaseCurrentRef = useRef(null);
  const phaseProgressRef = useRef(null);
  const phaseProgressTrackRef = useRef(null);

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const phaseList = phaseListRef.current;
    if (!phaseList || reduceMotion) return undefined;

    const cards = Array.from(phaseList.querySelectorAll('.phase-card'));
    const progressFill = phaseProgressRef.current;
    const progressTrack = phaseProgressTrackRef.current;
    if (!cards.length) return undefined;

    const context = gsap.context(() => {
      cards.forEach((card, index) => {
        const photo = card.querySelector('.phase-photo');
        const copy = card.querySelectorAll('.phase-copy > .eyebrow, .phase-copy h2, .phase-copy h3, .phase-copy > p, .phase-copy li');
        const hiddenClip = card.classList.contains('reverse') ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';

        gsap.set(photo, { clipPath: hiddenClip });
        gsap.set(copy, { autoAlpha: 0, y: 24 });

        const reveal = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 76%',
            toggleActions: 'play none play reverse',
            onEnter: () => { if (phaseCurrentRef.current) phaseCurrentRef.current.textContent = phases[index].n; },
            onEnterBack: () => { if (phaseCurrentRef.current) phaseCurrentRef.current.textContent = phases[index].n; },
          },
        });

        reveal
          .to(photo, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.inOut' })
          .to(copy, { autoAlpha: 1, y: 0, duration: 0.62, stagger: 0.065, ease: 'power2.out' }, '-=0.55');
      });

      gsap.set(progressFill, { scaleX: 0, transformOrigin: 'left center' });
      ScrollTrigger.create({
        trigger: phaseList,
        start: 'top 78%',
        end: 'bottom 48%',
        onUpdate: ({ progress }) => {
          const active = Math.min(cards.length - 1, Math.floor(progress * cards.length));
          if (phaseCurrentRef.current) phaseCurrentRef.current.textContent = phases[active].n;
          progressTrack?.setAttribute('aria-valuenow', String(active + 1));
          gsap.set(progressFill, { scaleX: progress });
        },
      });
    }, phaseList);

    return () => context.revert();
  }, []);
  return <main className="subpage"><PageHero kicker="Our procedure" title="From idea" accent="to space." description="Our structured five-phase procedure bridges creative thinking with practical coordination through construction." backgroundImage="/photos/official-projects/satheeshan-4.jpg" className="process-page-hero"/><section className="process-intro section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> 5-phase architectural journey</span><p>Every project begins with an understanding of its possibilities. Through careful exploration, thoughtful design and considered execution, we shape ideas into meaningful architectural outcomes.</p></section><section className="phase-list section-pad" ref={phaseListRef}><div className="phase-progress"><span ref={phaseCurrentRef}>01</span><div className="phase-progress-track" ref={phaseProgressTrackRef} role="progressbar" aria-label="Procedure progress" aria-valuemin="1" aria-valuemax={phases.length} aria-valuenow="1"><i ref={phaseProgressRef}/></div><span>{phases[phases.length - 1].n}</span></div>{phases.map((phase,i) => <article className={`phase-card ${i%2 ? 'reverse' : ''}`} key={phase.n}><div className="phase-photo"><img src={phase.image} alt={`${phase.title} phase`} loading="lazy"/></div><div className="phase-copy"><span className="eyebrow"><span className="eyebrow-dot"/> Phase {phase.n}</span><h2>{phase.title}</h2><h3>{phase.subtitle}</h3><p>{phase.desc}</p><ul>{phase.points.map(point => <li key={point}>{point}</li>)}</ul></div></article>)}</section><section className="next-step section-pad"><span className="eyebrow"><span className="eyebrow-dot"/> Ready to begin?</span><Link to="/contact" className="contact-title">Tell us<br/><em>what you imagine.</em><ArrowUpRight/></Link></section></main>;
}

export function ContactPage() {
  const [formStatus, setFormStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleInquiry = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setSubmitting(true);
    setFormStatus('');
    try {
      await submitInquiry(values);
      form.reset();
      setFormStatus('Thank you. Your message has been sent to the studio.');
    } catch {
      setFormStatus('We could not send your message right now. Please email info@technoplus.in.');
    } finally {
      setSubmitting(false);
    }
  };
  const mapUrl = 'https://www.google.com/maps/place/Techno+%2B+Associates/@11.0505832,76.0931171,909m/data=!3m1!1e3!4m14!1m7!3m6!1s0x3ba63522ec3ef783:0x6eb96efac027126b!2sTechno+%2B+Associates!8m2!3d11.0505832!4d76.0931171!16s%2Fg%2F11k4lrhrmd!3m5!1s0x3ba63522ec3ef783:0x6eb96efac027126b!8m2!3d11.0505832!4d76.0931171!16s%2Fg%2F11k4lrhrmd?hl=en&entry=ttu&g_ep=EgoyMDI2MTAxOC4wIKXMDSoASAFQAw%3D%3D';
  return <main className="subpage contact-redesign">
    <section className="contact-landing">
      <div className="contact-landing-content section-pad">
        <div className="contact-landing-copy">
          <span className="eyebrow"><span className="eyebrow-dot"/> Send us a message <span className="eyebrow-line"/></span>
          <h1>Let's build<br/><em>meaningful.</em></h1>
          <p>We'd love to hear from you. Whether you have a question about our services, a project in mind, or anything else, our team is ready to help.</p>
          <div className="contact-quick-details">
            <div><i><MapPin size={17}/></i><span><strong>TechnoPlus Associates</strong><small>Munduparamba, Malappuram</small></span></div>
            <div><i><Mail size={17}/></i><span><strong>Email</strong><a href="mailto:info@technoplus.in">info@technoplus.in</a></span></div>
            <div><i><Phone size={17}/></i><span><strong>Call directly</strong><a href="tel:+919037000619">+91 9037 00 0619</a></span></div>
          </div>
        </div>
        {firebaseReady ? <form className="contact-message-card" onSubmit={handleInquiry}>
          <span className="contact-form-kicker">Send us a message <i/></span>
          <label className="contact-field"><span>Name</span><span className="contact-input-wrap"><UserRound size={16}/><input name="name" autoComplete="name" maxLength={100} placeholder="John Doe" required/></span></label>
          <label className="contact-field"><span>Email</span><span className="contact-input-wrap"><Mail size={16}/><input name="email" type="email" autoComplete="email" maxLength={200} placeholder="john@example.com" required/></span></label>
          <label className="contact-field"><span>Mobile number</span><span className="contact-input-wrap"><Phone size={16}/><input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="+91 98765 43210" required/></span></label>
          <label className="contact-field"><span>Message</span><span className="contact-input-wrap contact-message-wrap"><MessageSquare size={16}/><textarea name="message" rows={4} maxLength={3000} placeholder="Tell us about your project..." required/></span></label>
          <div className="contact-form-actions"><button className="contact-send-button" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send message'} <ArrowRight size={17}/></button><a className="contact-whatsapp-button" href={`https://wa.me/919037000619?text=${encodeURIComponent('Hello Techno Plus Associates, I would like to discuss a project.')}`} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a></div>
          {formStatus && <p className={`contact-form-status ${formStatus.startsWith('Thank') ? 'is-success' : 'is-error'}`} role="status">{formStatus}</p>}
        </form> : <div className="contact-message-card contact-form-offline"><span className="contact-form-kicker">Send us a message <i/></span><h2>We'd love to hear from you.</h2><p>Online enquiries are temporarily unavailable. You can reach the studio by email or WhatsApp.</p><div className="contact-form-actions"><a className="contact-send-button" href="mailto:info@technoplus.in">Email the studio <ArrowRight size={17}/></a><a className="contact-whatsapp-button" href="https://wa.me/919037000619" target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a></div></div>}
      </div>
    </section>
    <section className="contact-map-card" aria-labelledby="contact-map-title">
      <div className="contact-map-heading"><div><h2 id="contact-map-title"><MapPin size={20}/> Visit our studio</h2><p>TechnoPlus Associates, Munduparamba, Malappuram</p></div><a href={mapUrl} target="_blank" rel="noreferrer">Open in Google Maps <ArrowRight size={16}/></a></div>
      <div className="contact-map-frame"><iframe title="Techno Plus Associates location in Munduparamba, Malappuram" src="https://maps.google.com/maps?q=11.0505832%2C76.0931171&t=k&z=17&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/></div>
    </section>
  </main>;
}
