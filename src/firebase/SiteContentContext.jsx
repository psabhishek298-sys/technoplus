import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { FALLBACK_PROJECTS } from '../data/projects.ts';
import { DEFAULT_CATEGORIES } from '../data/categories.ts';
import { GOOGLE_TESTIMONIALS } from '../data/testimonials.ts';
import { DEFAULT_HOME_EXPERTISE_ITEMS, DEFAULT_HOME_EXPERTISE_SECTION } from '../data/homeExpertise.js';
import { DEFAULT_ABOUT_TOURISM_ITEMS } from '../data/aboutTourism.js';
import { DEFAULT_ABOUT_HERO } from '../data/aboutHero.js';
import { DEFAULT_HOME_HERO } from '../data/homeHero.js';
import { DEFAULT_CLIENTS } from '../data/clients.js';
import { DEFAULT_PROCEDURE_INTRO } from '../data/procedurePage.js';
import { firebaseReady } from './config.js';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [projects, setProjects] = useState(firebaseReady ? [] : FALLBACK_PROJECTS);
  const [categories, setCategories] = useState(firebaseReady ? [] : DEFAULT_CATEGORIES.filter((item) => item.slug !== 'all'));
  const [clients, setClients] = useState(firebaseReady ? [] : DEFAULT_CLIENTS);
  const [testimonials, setTestimonials] = useState(firebaseReady ? [] : GOOGLE_TESTIMONIALS);
  const [homeExpertise, setHomeExpertise] = useState(firebaseReady ? [] : DEFAULT_HOME_EXPERTISE_ITEMS);
  const [homeExpertiseSection, setHomeExpertiseSection] = useState(DEFAULT_HOME_EXPERTISE_SECTION);
  const [aboutTourism, setAboutTourism] = useState(firebaseReady ? [] : DEFAULT_ABOUT_TOURISM_ITEMS);
  const [aboutHero, setAboutHero] = useState(DEFAULT_ABOUT_HERO);
  const [homeHero, setHomeHero] = useState(DEFAULT_HOME_HERO);
  const [procedurePublished, setProcedurePublished] = useState(true);
  const [procedureIntro, setProcedureIntro] = useState(DEFAULT_PROCEDURE_INTRO);
  const [sitePagesLoaded, setSitePagesLoaded] = useState(!firebaseReady);

  useEffect(() => {
    if (!firebaseReady) return undefined;
    let active = true;
    const unsubscribers = [];
    import('./content.js').then(({ subscribePublicContent, subscribeSectionSettings }) => {
      if (!active) return;
      const safeSubscribe = (name, setter) => subscribePublicContent(name, setter, (error) => console.warn(`Could not load public ${name}:`, error));
      unsubscribers.push(
        safeSubscribe('projects', setProjects),
        safeSubscribe('categories', setCategories),
        safeSubscribe('clients', setClients),
        safeSubscribe('testimonials', setTestimonials),
        safeSubscribe('homeExpertise', setHomeExpertise),
        safeSubscribe('aboutTourism', setAboutTourism),
        subscribeSectionSettings('homeExpertise', (settings) => {
          setHomeExpertiseSection(settings || DEFAULT_HOME_EXPERTISE_SECTION);
        }, (error) => console.warn('Could not load home section settings:', error)),
        subscribeSectionSettings('aboutHero', (settings) => {
          if (settings?.backgroundImage) setAboutHero({ ...DEFAULT_ABOUT_HERO, ...settings });
        }, (error) => console.warn('Could not load About hero settings:', error)),
        subscribeSectionSettings('homeHero', (settings) => {
          if (settings) setHomeHero({ ...DEFAULT_HOME_HERO, ...settings });
        }, (error) => console.warn('Could not load Home hero settings:', error)),
        subscribeSectionSettings('sitePages', (settings) => {
          setProcedurePublished(settings?.procedurePublished !== false);
          setProcedureIntro(settings?.procedureIntro || DEFAULT_PROCEDURE_INTRO);
          setSitePagesLoaded(true);
        }, (error) => {
          console.warn('Could not load website page settings:', error);
          setSitePagesLoaded(true);
        }),
      );
    }).catch((error) => console.warn('Could not initialize public content:', error));
    return () => {
      active = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  const value = useMemo(() => ({ projects, categories, clients, testimonials, homeExpertise, homeExpertiseSection, aboutTourism, aboutHero, homeHero, procedurePublished, procedureIntro, sitePagesLoaded }), [projects, categories, clients, testimonials, homeExpertise, homeExpertiseSection, aboutTourism, aboutHero, homeHero, procedurePublished, procedureIntro, sitePagesLoaded]);
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const value = useContext(SiteContentContext);
  if (!value) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return value;
}
