import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getDoc } from 'firebase/firestore';
import { ArrowDown, ArrowLeft, ArrowUp, BriefcaseBusiness, Building2, FolderKanban, GripVertical, LogOut, MessageSquareQuote, Plus, Search, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { auth, db, firebaseReady } from '../firebase/client.js';
import { docRef, ensureAboutHeroDefaults, ensureAboutTourismDefaults, ensureHomeExpertiseDefaults, importCurrentSiteContent, markInquiryStatus, removeContent, saveContent, saveContentOrder, saveHomeHeroSettings, saveProcedurePageVisibility, saveSectionSettings, subscribeAdminContent, subscribeSectionSettings, syncClientLogosFromFolder } from '../firebase/content.js';
import { DEFAULT_HOME_EXPERTISE_SECTION } from '../data/homeExpertise.js';
import { DEFAULT_ABOUT_HERO } from '../data/aboutHero.js';
import { DEFAULT_HOME_HERO } from '../data/homeHero.js';
import { DEFAULT_CLIENTS } from '../data/clients.js';
import { DEFAULT_PROCEDURE_INTRO } from '../data/procedurePage.js';
import { useSiteContent } from '../firebase/SiteContentContext.jsx';
import CloudinaryImageField from './CloudinaryImageField.jsx';
import './admin.css';

const TABS = [
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'categories', label: 'Categories', icon: BriefcaseBusiness },
  { id: 'clients', label: 'Clients', icon: Building2 },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'homeExpertise', label: 'Home services', icon: Building2 },
  { id: 'aboutTourism', label: 'About destinations', icon: Building2 },
  { id: 'inquiries', label: 'Inquiries', icon: Users },
];
const NAV_TABS = [{ id: 'overview', label: 'Overview', icon: Building2 }, ...TABS];

const EDITORS = {
  projects: [
    { key: 'title', label: 'Project title', required: true },
    { key: 'location', label: 'Location', required: true },
    { key: 'year', label: 'Year' },
    { key: 'tagline', label: 'Tagline', type: 'textarea' },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'category', label: 'Category', type: 'select', required: true },
    { key: 'featured', label: 'Show in homepage Featured Projects', type: 'checkbox' },
  ],
  categories: [
    { key: 'name', label: 'Category name', required: true },
  ],
  clients: [
    { key: 'order', label: 'Display position', type: 'number', required: true, hint: 'You can also drag client rows to reorder them.' },
  ],
  testimonials: [
    { key: 'name', label: 'Name', required: true }, { key: 'location', label: 'Location' },
    { key: 'quote', label: 'Testimonial', type: 'textarea', required: true }, { key: 'rating', label: 'Rating (1–5)', type: 'number', required: true },
  ],
  homeExpertise: [
    { key: 'title', label: 'Name', required: true },
    { key: 'location', label: 'Location', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'order', label: 'Position', type: 'number', required: true },
  ],
  aboutTourism: [
    { key: 'name', label: 'Name', required: true },
    { key: 'description', label: 'Description', type: 'textarea', required: true },
    { key: 'location', label: 'Location', required: true },
    { key: 'order', label: 'Position', type: 'number', required: true },
  ],
};

const EMPTY_DATA = { projects: [], categories: [], clients: [], testimonials: [], homeExpertise: [], aboutTourism: [], inquiries: [] };
const formatDate = (value) => value?.toDate ? value.toDate().toLocaleString() : 'Just now';
const plural = (count, label) => `${count} ${label}${count === 1 ? '' : 's'}`;
const toSlug = (value) => value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function AdminPage() {
  const [authState, setAuthState] = useState(firebaseReady ? 'checking' : 'unconfigured');
  const [adminUser, setAdminUser] = useState(null);
  const [authMessage, setAuthMessage] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [records, setRecords] = useState(EMPTY_DATA);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [sectionSettings, setSectionSettings] = useState(DEFAULT_HOME_EXPERTISE_SECTION);
  const [aboutHeroSettings, setAboutHeroSettings] = useState(DEFAULT_ABOUT_HERO);
  const [homeHeroSettings, setHomeHeroSettings] = useState(DEFAULT_HOME_HERO);
  const [procedurePublished, setProcedurePublished] = useState(true);
  const [procedureIntro, setProcedureIntro] = useState(DEFAULT_PROCEDURE_INTRO);
  const [draggedRecordId, setDraggedRecordId] = useState('');
  const syncedUser = useRef('');
  const { categories: siteCategories } = useSiteContent();

  useEffect(() => {
    if (!firebaseReady) return undefined;
    return onAuthStateChanged(auth, async (user) => {
      setAuthMessage('');
      if (!user) {
        setAdminUser(null);
        setAuthState('signed-out');
        return;
      }
      setAuthState('checking');
      try {
        const role = await getDoc(docRef('adminUsers', user.uid));
        if (role.exists() && role.data().enabled === true) {
          setAdminUser(user);
          setAuthState('admin');
        } else {
          setAdminUser(null);
          await signOut(auth);
          setAuthState('signed-out');
          setAuthMessage('This account does not have admin access. Ask the project owner to enable it.');
        }
      } catch (error) {
        setAdminUser(null);
        setAuthState('signed-out');
        setAuthMessage(error.message || 'Could not verify admin access. Check your Firebase setup.');
      }
    });
  }, []);

  useEffect(() => {
    if (authState !== 'admin') return undefined;
    const unsubscribe = TABS.map(({ id }) => subscribeAdminContent(id, (items) => {
      setRecords((current) => {
        const next = { ...current, [id]: items };
        return next;
      });
    }, (error) => setNotice(error.message || 'Could not load records.')));
    const settingsStop = subscribeSectionSettings('homeExpertise', (settings) => {
      if (settings) setSectionSettings(settings);
    }, (error) => setNotice(error.message || 'Could not load home section settings.'));
    const aboutHeroStop = subscribeSectionSettings('aboutHero', (settings) => {
      if (settings) setAboutHeroSettings({ ...DEFAULT_ABOUT_HERO, ...settings });
    }, (error) => setNotice(error.message || 'Could not load About hero settings.'));
    const homeHeroStop = subscribeSectionSettings('homeHero', (settings) => {
      if (settings) setHomeHeroSettings({ ...DEFAULT_HOME_HERO, ...settings });
    }, (error) => setNotice(error.message || 'Could not load Home hero images.'));
    const sitePagesStop = subscribeSectionSettings('sitePages', (settings) => {
      setProcedurePublished(settings?.procedurePublished !== false);
      setProcedureIntro(settings?.procedureIntro || DEFAULT_PROCEDURE_INTRO);
    }, (error) => setNotice(error.message || 'Could not load website page settings.'));
    return () => { unsubscribe.forEach((stop) => stop()); settingsStop(); aboutHeroStop(); homeHeroStop(); sitePagesStop(); };
  }, [authState]);

  useEffect(() => {
    if (authState !== 'admin' || !adminUser?.uid || syncedUser.current === adminUser.uid) return;
    syncedUser.current = adminUser.uid;
    let active = true;
    Promise.all([ensureHomeExpertiseDefaults(), ensureAboutTourismDefaults(), ensureAboutHeroDefaults()]).catch((error) => {
      if (!active) return;
      syncedUser.current = '';
      setNotice(`${error.message || 'Could not sync existing website content.'} Use “Sync missing content” to retry.`);
    });
    return () => { active = false; };
  }, [authState, adminUser]);

  const currentItems = records[activeTab] || [];
  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return currentItems;
    return currentItems.filter((item) => Object.values(item).some((value) => String(value ?? '').toLowerCase().includes(term)));
  }, [currentItems, search]);

  const handleSignIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setAuthMessage('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthMessage('Sign-in failed. Check the email and password, and make sure Email/Password sign-in is enabled in Firebase.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {};
    for (const field of EDITORS[activeTab]) {
      const value = form.get(field.key);
      values[field.key] = field.type === 'checkbox' ? value === 'on' : field.type === 'number' ? Number(value || 0) : String(value ?? '').trim();
    }
    if (activeTab === 'projects') {
      const gallery = String(editing.galleryText || '').split('\n').map((url) => url.trim()).filter(Boolean);
      values.galleryText = gallery.join('\n');
      if (!gallery.length) {
        setFormError('Add at least one project image. The first image becomes the thumbnail.');
        return;
      }
      if (gallery.length > 30) {
        setFormError('A project can have up to 30 images.');
        return;
      }
      const title = String(values.title || '').trim();
      const slugBase = toSlug(title) || `project-${Date.now()}`;
      let slug = slugBase;
      let suffix = 2;
      while (records.projects.some((item) => item.slug === slug && item.id !== editing.id)) slug = `${slugBase}-${suffix++}`;
      values.slug = slug;
      values.coverImage = gallery[0];
      values.heroImage = gallery[0];
      values.area = editing.area || '';
      values.status = editing.status || '';
      values.concept = editing.concept || '';
      values.materialsText = editing.materialsText || '';
      values.statsText = editing.statsText || '';
      values.published = true;
      values.order = editing.order || (Math.max(0, ...records.projects.map((item) => Number(item.order) || 0)) + 1);
    }
    if (activeTab === 'categories') {
      const name = String(values.name || '').trim();
      const slugBase = toSlug(name) || `category-${Date.now()}`;
      let slug = slugBase;
      let suffix = 2;
      while (records.categories.some((item) => item.slug === slug && item.id !== editing.id)) slug = `${slugBase}-${suffix++}`;
      values.slug = slug;
      values.description = editing.description || '';
      values.order = editing.order || (Math.max(0, ...records.categories.map((item) => Number(item.order) || 0)) + 1);
      values.published = true;
    }
    if (activeTab === 'clients') {
      if (!editing.logoPath) {
        setFormError('Upload a client logo before saving.');
        return;
      }
      values.logoPath = editing.logoPath;
      values.name = editing.name || `Client ${String(records.clients.length + 1).padStart(2, '0')}`;
      values.website = editing.website || '';
      values.order = Math.max(1, Number(values.order) || Number(editing.order) || records.clients.length + 1);
      values.published = true;
    }
    if (activeTab === 'testimonials') {
      values.role = editing.role || '';
      values.order = editing.order || (Math.max(0, ...records.testimonials.map((item) => Number(item.order) || 0)) + 1);
      values.published = true;
    }
    if (activeTab === 'homeExpertise') {
      if (!editing.src) {
        setFormError('Upload a photo before saving.');
        return;
      }
      values.src = editing.src;
      values.published = true;
      values.order = Math.max(1, Number(values.order) || 1);
    }
    if (activeTab === 'aboutTourism') {
      if (!editing.src) {
        setFormError('Upload a photo before saving.');
        return;
      }
      values.src = editing.src;
      values.projectId = editing.projectId || '';
      values.published = true;
      values.order = Math.max(1, Number(values.order) || 1);
    }
    setBusy(true);
    setFormError('');
    try {
      if (activeTab === 'clients') {
        const targetPosition = Math.max(1, Math.min(records.clients.length + (editing.id ? 0 : 1), Number(values.order) || records.clients.length + 1));
        const saved = await saveContent(activeTab, editing?.id, values);
        const savedId = editing.id || saved?.id;
        if (!editing.id && savedId) setEditing((current) => ({ ...current, id: savedId }));
        const ordered = records.clients.filter((item) => item.id !== editing.id);
        ordered.splice(Math.min(targetPosition - 1, ordered.length), 0, { ...editing, ...values, id: savedId });
        await saveContentOrder('clients', ordered);
      } else {
        await saveContent(activeTab, editing?.id, values);
      }
      setEditing(null);
      setNotice(activeTab === 'clients' ? 'Client logo and display order saved.' : `${editingLabel} saved.`);
    } catch (error) {
      setFormError(error.message || 'Could not save. Check the Firebase project and security rules.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSectionSettings = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      await saveSectionSettings('homeExpertise', sectionSettings);
      setNotice('Home section content saved.');
    } catch (error) {
      setNotice(error.message || 'Could not save home section content.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAboutHero = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      await saveSectionSettings('aboutHero', aboutHeroSettings);
      setNotice('About hero image saved to Firestore.');
    } catch (error) {
      setNotice(error.message || 'Could not save the About hero image.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveHomeHero = async (event) => {
    event.preventDefault();
    if (![homeHeroSettings.mainImage, homeHeroSettings.sideImage, homeHeroSettings.detailImage].every(Boolean)) {
      setNotice('Choose one image for each hero frame before saving.');
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      await saveHomeHeroSettings(homeHeroSettings);
      setNotice('Homepage hero photos saved. They are cropped to the existing frames.');
    } catch (error) {
      setNotice(error.code === 'permission-denied'
        ? 'Firebase rejected this save. Deploy the updated Firestore rules to enable Home Hero image settings.'
        : error.message || 'Could not save the homepage hero photos.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePageVisibility = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      await saveProcedurePageVisibility(procedurePublished, procedureIntro);
      setNotice(`Our Process page settings saved. The page is ${procedurePublished ? 'visible' : 'hidden'} on the website.`);
    } catch (error) {
      setNotice(error.code === 'permission-denied'
        ? 'Firebase rejected this save. Deploy the updated Firestore rules to allow the Procedure introduction field, then save again.'
        : error.message || 'Could not save website page settings.');
    } finally {
      setBusy(false);
    }
  };

  const openProjectEditor = (item) => {
    const gallery = String(item.galleryText || '').split('\n').map((url) => url.trim()).filter(Boolean);
    if (item.coverImage && !gallery.includes(item.coverImage)) gallery.unshift(item.coverImage);
    setEditing({ ...item, galleryText: gallery.join('\n') });
  };

  const moveRecord = async (collectionName, sourceId, targetId) => {
    if (!['projects', 'clients'].includes(collectionName)) return;
    const previous = records[collectionName];
    const ordered = [...previous];
    const from = ordered.findIndex((item) => item.id === sourceId);
    const to = ordered.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0 || from === to) return;
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved);
    setRecords((current) => ({ ...current, [collectionName]: ordered.map((item, index) => ({ ...item, order: index + 1 })) }));
    setDraggedRecordId('');
    try {
      await saveContentOrder(collectionName, ordered);
      setNotice(collectionName === 'clients' ? 'Client logo order saved.' : 'Project order saved. The website now uses this order.');
    } catch (error) {
      setRecords((current) => ({ ...current, [collectionName]: previous }));
      setNotice(error.message || `Could not save ${collectionName === 'clients' ? 'client' : 'project'} order.`);
    }
  };

  const moveProject = (sourceId, targetId) => moveRecord('projects', sourceId, targetId);

  const handleDelete = async (item) => {
    const title = item.title || item.name || 'this record';
    if (!window.confirm(`Remove “${title}” from the website? This cannot be undone.`)) return;
    try {
      await removeContent(activeTab, item.id);
      setNotice('Record removed.');
    } catch (error) {
      setNotice(error.message || 'Could not remove this record.');
    }
  };

  const handleImport = async () => {
    setBusy(true);
    setNotice('');
    try {
      const imported = await importCurrentSiteContent();
      setNotice(imported
        ? `Synced ${imported} missing projects, categories and testimonials from the current website into Firebase. Existing admin content was kept.`
        : 'The current website content is already in Firebase. Existing admin content was kept.');
    } catch (error) {
      setNotice(error.message || 'Could not import the current site content.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncClientLogos = async () => {
    setBusy(true);
    setNotice('');
    try {
      const { added, total } = await syncClientLogosFromFolder();
      setNotice(`Synced all ${DEFAULT_CLIENTS.length} logos from public/clints (${added} added; ${total} client records currently in Firebase).`);
    } catch (error) {
      setNotice(error.message || 'Could not replace the client logos.');
    } finally {
      setBusy(false);
    }
  };

  if (authState === 'unconfigured') return <main className="admin-page"><section className="admin-setup"><div className="admin-mark"><img src="/techno-logo.svg" alt="Techno Plus"/></div><span className="admin-eyebrow"><ShieldCheck size={15}/> Secure studio access</span><h1>Admin is ready<br/><em>for Firebase.</em></h1><p>Connect your Firebase web app config to enable secure sign-in and content editing. This admin page does not create a local or demo password.</p><Link to="/" className="admin-back-link"><ArrowLeft size={15}/> Return to website</Link><small>Setup instructions are in the project root: FIREBASE_SETUP.md</small></section></main>;

  if (authState === 'checking') return <main className="admin-page"><div className="admin-loading"><span className="admin-spinner"/> Verifying secure access…</div></main>;

  if (authState !== 'admin') return <main className="admin-page"><section className="admin-login">
    <Link to="/" className="admin-back-link"><ArrowLeft size={15}/> Back to website</Link>
    <div className="admin-login-card"><div className="admin-mark"><img src="/techno-logo.svg" alt="Techno Plus"/></div><span className="admin-eyebrow"><ShieldCheck size={15}/> Private admin access</span><h1>Welcome<br/><em>back.</em></h1><p>Sign in with the admin account created in Firebase Authentication.</p>
      <form onSubmit={handleSignIn}><label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required/></label>{authMessage && <div className="admin-error" role="alert">{authMessage}</div>}<button className="admin-primary" disabled={busy}>{busy ? 'Checking…' : 'Sign in securely'}</button></form>
      <small>Admin permissions are checked against Firestore security rules.</small>
    </div>
  </section></main>;

  const editingFields = EDITORS[activeTab] || [];
  const editingLabel = activeTab === 'homeExpertise' ? 'home service' : activeTab === 'aboutTourism' ? 'destination' : activeTab === 'categories' ? 'category' : activeTab === 'clients' ? 'client' : activeTab.slice(0, -1);
  const newRecord = () => {
    const base = activeTab === 'projects' ? { title: '', slug: '', category: siteCategories[0]?.name || '', location: '', year: new Date().getFullYear(), tagline: '', description: '', galleryText: '', coverImage: '', heroImage: '', featured: false, published: true } :
      activeTab === 'categories' ? { name: '', slug: '', published: true } :
      activeTab === 'clients' ? { name: '', website: '', logoPath: '', published: true } :
        activeTab === 'homeExpertise' ? { title: '', location: '', description: '', src: '', published: true } :
        activeTab === 'aboutTourism' ? { name: '', location: '', description: '', src: '', projectId: '', published: true } :
          { name: '', location: '', quote: '', rating: 5, published: true };
    const maxOrder = Math.max(0, ...currentItems.map((item) => item.order || 0));
    return { ...base, order: maxOrder + 1 };
  };
  const labelFor = (item) => item.title || item.name || item.id;

  return <main className="admin-workspace">
    <aside className="admin-sidebar"><Link to="/" className="admin-sidebar-brand"><img src="/techno-logo.svg" alt="Techno Plus"/><span>STUDIO ADMIN</span></Link><div className="admin-nav-label">CONTENT</div><nav>{NAV_TABS.map(({ id, label, icon: Icon }) => <button key={id} className={activeTab === id ? 'active' : ''} onClick={() => { setActiveTab(id); setSearch(''); setNotice(''); }}><Icon size={17}/><span>{label}</span>{id !== 'overview' && <small>{records[id].length}</small>}</button>)}</nav><div className="admin-sidebar-bottom"><Link to="/" target="_blank"><ArrowLeft size={15}/> View website</Link><span><ShieldCheck size={14}/> Admin protected</span></div></aside>
    <section className="admin-main"><header className="admin-topbar"><div><span>TECHNO PLUS ASSOCIATES</span><strong>Content management</strong></div><div className="admin-user"><span>{adminUser?.email}</span><button onClick={() => signOut(auth)} aria-label="Sign out"><LogOut size={16}/> Sign out</button></div></header>
      <div className="admin-content"><div className="admin-page-title"><div><span className="admin-eyebrow">{activeTab === 'overview' ? 'STUDIO OVERVIEW' : 'CONTENT MANAGEMENT'}</span><h1>{activeTab === 'overview' ? <>Good day<span>.</span></> : <>{TABS.find((tab) => tab.id === activeTab)?.label}<span>.</span></>}</h1><p>{activeTab === 'overview' ? 'Your website content at a glance.' : `Manage ${TABS.find((tab) => tab.id === activeTab)?.label.toLowerCase()} published across your website.`}</p></div><div className="admin-page-title-actions">{activeTab === 'clients' && <button className="admin-secondary" onClick={handleSyncClientLogos} disabled={busy}>{busy ? 'Syncing logos…' : 'Add / refresh folder logos'}</button>}{activeTab !== 'overview' && activeTab !== 'inquiries' && <button className="admin-primary admin-add" onClick={() => { setFormError(''); setEditing(newRecord()); }}><Plus size={17}/> Add {activeTab === 'projects' ? 'project' : activeTab === 'categories' ? 'category' : activeTab === 'clients' ? 'client logo' : activeTab === 'homeExpertise' ? 'service' : activeTab === 'aboutTourism' ? 'destination' : 'testimonial'}</button>}</div></div>
        {activeTab === 'overview' && <div className="admin-overview">{TABS.map(({ id, label, icon: Icon }) => <button key={id} className="" onClick={() => { setActiveTab(id); setSearch(''); }}><span><Icon size={17}/>{label}</span><strong>{records[id].length}</strong></button>)}</div>}
        {activeTab === 'overview' && <form className="admin-section-settings" onSubmit={handleSavePageVisibility}><div className="admin-section-settings-heading"><div><strong>Website pages</strong><p>Choose whether visitors can see the Our Process page and its navigation links.</p></div><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save page settings'}</button></div><div className="admin-fields"><label className="checkbox-field"><input type="checkbox" checked={procedurePublished} onChange={(event) => setProcedurePublished(event.target.checked)}/><span>Show Our Process page<small>{procedurePublished ? 'The page and its links are visible on the website.' : 'The page and its links are hidden from visitors.'}</small></span></label><label className="span-2">Procedure introduction<textarea value={procedureIntro} onChange={(event) => setProcedureIntro(event.target.value)} rows={4} maxLength={1200} required/></label></div></form>}
        {activeTab === 'overview' && <form className="admin-section-settings admin-home-hero-settings" onSubmit={handleSaveHomeHero}><div className="admin-section-settings-heading"><div><strong>Homepage hero photos</strong><p>Upload or replace each photo. Preview shows how they fit the fixed hero frames; images are cropped automatically to fill each frame.</p></div><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save hero photos'}</button></div><div className="admin-home-hero-layout"><div className="admin-home-hero-preview" aria-label="Preview of the homepage hero photo template"><div className="admin-home-hero-preview-main"><img src={homeHeroSettings.mainImage} alt="Main center crop preview"/></div><div className="admin-home-hero-preview-side"><img src={homeHeroSettings.sideImage} alt="Right-side crop preview"/></div><div className="admin-home-hero-preview-detail"><img src={homeHeroSettings.detailImage} alt="Small overlay crop preview"/></div></div><div className="admin-home-hero-uploaders"><CloudinaryImageField label="Main center photo · portrait crop" value={homeHeroSettings.mainImage || ''} onChange={(value) => setHomeHeroSettings((current) => ({ ...current, mainImage: value }))}/><CloudinaryImageField label="Right-side photo" value={homeHeroSettings.sideImage || ''} onChange={(value) => setHomeHeroSettings((current) => ({ ...current, sideImage: value }))}/><CloudinaryImageField label="Small overlay photo" value={homeHeroSettings.detailImage || ''} onChange={(value) => setHomeHeroSettings((current) => ({ ...current, detailImage: value }))}/></div></div></form>}
        {activeTab === 'overview' && authState === 'admin' && <div className="admin-import"><div><strong>Sync website content</strong><p>Add any missing projects, categories and testimonials from the current site to Firebase. Existing records are kept; future edits from here publish to the website.</p></div><button onClick={handleImport} disabled={busy}>{busy ? 'Syncing…' : 'Sync missing content'}</button></div>}
        {notice && <div className="admin-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
        {activeTab !== 'overview' && <><div className="admin-list-heading"><div><h2>{TABS.find((tab) => tab.id === activeTab)?.label}</h2><p>{activeTab === 'inquiries' ? 'Private contact messages. Only approved admins can read them.' : activeTab === 'homeExpertise' ? 'Edit the homepage section and manage its service cards.' : activeTab === 'aboutTourism' ? 'Manage the destinations shown in the About page tourism section.' : 'Only published records appear on the public website.'}</p></div><label className="admin-search"><Search size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${activeTab}…`}/></label></div>
        {activeTab === 'homeExpertise' && <form className="admin-section-settings" onSubmit={handleSaveSectionSettings}><div className="admin-section-settings-heading"><div><strong>Section content</strong><p>These fields control the What We Do section heading and introduction.</p></div><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save section'}</button></div><div className="admin-fields"><label>Name<input value={sectionSettings.name || ''} onChange={(event) => setSectionSettings((current) => ({ ...current, name: event.target.value }))} maxLength={100} required/></label><label className="span-2">Heading<input value={sectionSettings.heading || ''} onChange={(event) => setSectionSettings((current) => ({ ...current, heading: event.target.value }))} maxLength={180} required/></label><label className="span-2">Description<textarea value={sectionSettings.description || ''} onChange={(event) => setSectionSettings((current) => ({ ...current, description: event.target.value }))} rows={3} maxLength={600} required/></label></div></form>}
        {activeTab === 'aboutTourism' && <form className="admin-section-settings" onSubmit={handleSaveAboutHero}><div className="admin-section-settings-heading"><div><strong>About page hero background</strong><p>Upload or replace the full-width background image. The selected image URL is saved in Firestore.</p></div><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save image'}</button></div><div className="cloudinary-uploaders"><CloudinaryImageField label="About hero background" value={aboutHeroSettings.backgroundImage || ''} onChange={(value) => setAboutHeroSettings((current) => ({ ...current, backgroundImage: value }))}/></div></form>}
        {['projects', 'clients'].includes(activeTab) && <p className="admin-reorder-hint"><GripVertical size={16}/> Drag a {activeTab === 'clients' ? 'client logo' : 'project'} row to change its website position, or use the arrow buttons.</p>}
        {activeTab === 'inquiries' ? <div className="admin-inquiries">{filteredItems.length ? filteredItems.map((item) => <article key={item.id} className={`admin-inquiry ${item.status === 'new' ? 'is-new' : ''}`}><div className="admin-inquiry-head"><div><span className={`inquiry-status ${item.status || 'new'}`}>{item.status || 'new'}</span><strong>{item.name}</strong></div><time>{formatDate(item.createdAt)}</time></div><div className="admin-inquiry-contact"><a href={`mailto:${item.email}`}>{item.email}</a>{item.phone && <a href={`tel:${item.phone}`}>{item.phone}</a>}</div>{(item.projectType || item.location || item.budget) && <div className="admin-inquiry-meta">{[item.projectType, item.location, item.budget].filter(Boolean).join(' · ')}</div>}<p>{item.message}</p><div className="admin-inquiry-actions"><button onClick={() => markInquiryStatus(item.id, item.status === 'new' ? 'read' : 'new')}>{item.status === 'new' ? 'Mark as read' : 'Mark as new'}</button><button className="admin-delete" onClick={() => handleDelete(item)}><Trash2 size={14}/> Remove</button></div></article>) : <EmptyState title="No inquiries yet" description="Messages submitted through the website contact form will appear here."/>}</div> : <div className="admin-records">{filteredItems.length ? filteredItems.map((item) => { const recordIndex = records[activeTab].findIndex((record) => record.id === item.id); const canDrag = ['projects', 'clients'].includes(activeTab) && !search.trim(); return <article className={`admin-record ${canDrag ? 'is-draggable' : ''} ${draggedRecordId === item.id ? 'is-dragging' : ''}`} key={item.id} draggable={canDrag} onDragStart={() => setDraggedRecordId(item.id)} onDragEnd={() => setDraggedRecordId('')} onDragOver={(event) => { if (canDrag) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); if (canDrag) moveRecord(activeTab, draggedRecordId, item.id); }}><div className="admin-record-order">{String(item.order || 0).padStart(2, '0')}</div><div className={`admin-record-copy ${activeTab === 'clients' ? 'admin-client-record-logo' : ''}`}>{activeTab === 'clients' ? <img src={item.logoPath} alt={`${item.name || 'Client'} logo`}/> : <><strong>{labelFor(item)}</strong><span>{item.category || item.location || item.slug || item.role || item.description || 'Content record'}{item.featured ? ' · Featured on home' : ''}</span></>}</div><span className={`admin-publish ${item.published ? 'published' : 'draft'}`}>{item.published ? 'Published' : 'Draft'}</span><div className="admin-record-actions">{canDrag && <><button className="admin-order-button" onClick={() => recordIndex > 0 && moveRecord(activeTab, item.id, records[activeTab][recordIndex - 1].id)} disabled={recordIndex <= 0} aria-label={`Move ${activeTab === 'clients' ? 'client logo' : labelFor(item)} up`}><ArrowUp size={16}/></button><button className="admin-order-button" onClick={() => recordIndex < records[activeTab].length - 1 && moveRecord(activeTab, item.id, records[activeTab][recordIndex + 1].id)} disabled={recordIndex >= records[activeTab].length - 1} aria-label={`Move ${activeTab === 'clients' ? 'client logo' : labelFor(item)} down`}><ArrowDown size={16}/></button></>}<button onClick={() => activeTab === 'projects' ? openProjectEditor(item) : setEditing(item)}>Edit</button><button className="admin-delete" onClick={() => handleDelete(item)} aria-label={`Remove ${labelFor(item)}`}><Trash2 size={15}/></button></div></article>}) : <EmptyState title={`No ${activeTab} found`} description="Add a record or clear your search to see available content."/>}</div>}</>}
      </div>
    </section>

    {editing && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><section className={`admin-modal${['projects', 'homeExpertise', 'aboutTourism', 'clients'].includes(activeTab) ? ' admin-modal--cloudinary' : ''}`} role="dialog" aria-modal="true" aria-labelledby="admin-editor-title"><header><div><span className="admin-eyebrow">{editing.id ? 'UPDATE CONTENT' : 'NEW CONTENT'}</span><h2 id="admin-editor-title">{editing.id ? 'Edit' : 'Add'} {editingLabel}</h2></div><button className="admin-close" onClick={() => setEditing(null)} aria-label="Close editor"><X size={20}/></button></header><form onSubmit={handleSave}><div className="admin-fields">{editingFields.map((field) => <label key={field.key} className={`${field.type === 'textarea' ? 'span-2' : ''} ${field.type === 'checkbox' ? 'checkbox-field' : ''}`}>{field.type === 'checkbox' ? <><input type="checkbox" name={field.key} defaultChecked={Boolean(editing[field.key])}/><span>{field.label}{field.hint && <small>{field.hint}</small>}</span></> : <>{field.label}{field.type === 'textarea' ? <textarea name={field.key} value={editing[field.key] ?? ''} onChange={(event) => setEditing((current) => ({ ...current, [field.key]: event.target.value }))} required={field.required} rows={field.key === 'description' || field.key === 'quote' ? 4 : 3}/> : field.type === 'select' ? <select name={field.key} value={editing[field.key] || ''} onChange={(event) => setEditing((current) => ({ ...current, [field.key]: event.target.value }))} required={field.required}>{field.options ? field.options.map((option) => <option key={option} value={option}>{option}</option>) : <><option value="" disabled>Choose a category</option>{siteCategories.filter((item) => item.published !== false).map((item) => <option key={item.id || item.slug} value={item.name}>{item.name}</option>)}</>}</select> : <input name={field.key} type={field.type || 'text'} {...(field.type === 'number' ? { value: editing[field.key] ?? '', onChange: (event) => setEditing((current) => ({ ...current, [field.key]: event.target.value })) } : { defaultValue: editing[field.key] ?? '' })} required={field.required} min={['rating', 'order'].includes(field.key) ? 1 : undefined} max={field.key === 'rating' ? 5 : undefined}/ >}{field.hint && <small>{field.hint}</small>}</>}</label>)}{activeTab === 'aboutTourism' && <label className="span-2">Link to project<select value={editing.projectId || ''} onChange={(event) => setEditing((current) => ({ ...current, projectId: event.target.value }))}><option value="">No project linked</option>{records.projects.map((project) => <option key={project.id} value={project.id}>{project.title}{project.category ? ` · ${project.category}` : ''}{project.location ? ` · ${project.location}` : ''}</option>)}</select><small>Select the project this destination should open on the website.</small></label>}</div>
      {activeTab === 'projects' && <div className="cloudinary-uploaders"><CloudinaryImageField label="Project images" multiple value={editing.galleryText || ''} onChange={(value) => { const images = value.split('\n').filter(Boolean); setEditing((current) => ({ ...current, galleryText: value, ...(images.length ? { coverImage: images[0], heroImage: images[0] } : {}) })); }}/></div>}
      {activeTab === 'homeExpertise' && <div className="cloudinary-uploaders"><CloudinaryImageField label="Photo" value={editing.src || ''} onChange={(value) => setEditing((current) => ({ ...current, src: value }))}/></div>}
      {activeTab === 'aboutTourism' && <div className="cloudinary-uploaders"><CloudinaryImageField label="Photo" value={editing.src || ''} onChange={(value) => setEditing((current) => ({ ...current, src: value }))}/></div>}
      {activeTab === 'clients' && <div className="cloudinary-uploaders"><CloudinaryImageField label="Client logo" value={editing.logoPath || ''} onChange={(value) => setEditing((current) => ({ ...current, logoPath: value }))}/></div>}
      {formError && <div className="admin-error" role="alert">{formError}</div>}<div className="admin-modal-actions"><button type="button" onClick={() => setEditing(null)}>Cancel</button><button className="admin-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div></form></section></div>}
  </main>;
}

function EmptyState({ title, description }) {
  return <div className="admin-empty"><span><FolderKanban size={19}/></span><strong>{title}</strong><p>{description}</p></div>;
}
