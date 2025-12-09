import React, { useState, useEffect, useLayoutEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { supabase } from './src/integrations/supabase/client';
import { Session } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react'; // Import Loader2 for loading spinner

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CookieBanner } from './components/CookieBanner';
import { ScrollToTopButton } from './components/ScrollToTopButton';

import { Home } from './pages/Home';
import { About } from './pages/About';
import { Portfolio } from './pages/Portfolio';
import { Contact } from './pages/Contact';
import { Shop } from './pages/Shop';
import { Admin } from './pages/Admin';
import { SocialForm } from './pages/SocialForm';
import { Login } from './pages/Login';
import { Legal } from './pages/Legal';

import { INITIAL_PROJECTS, SHOP_ITEMS as INITIAL_SHOP_ITEMS, INITIAL_SITE_CONFIG, INITIAL_TEAM } from './constants';
import { Project, ShopItem, User, SiteConfig, TeamMember, SocialFormResponse } from './types';

// ScrollToTop component to reset scroll on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Protected Route Component
const ProtectedRoute = ({ children, session }: { children: React.ReactElement, session: Session | null }) => {
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const App: React.FC = () => {
  // Session State
  const [session, setSession] = useState<Session | null>(null);

  // Data State
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null); // Initialize as null
  const [projects, setProjects] = useState<Project[]>([]);
  const [products, setProducts] = useState<ShopItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]); // Now fetched from DB
  const [socialResponses, setSocialResponses] = useState<SocialFormResponse[]>([]);
  const [isLoadingInitialData, setIsLoadingInitialData] = useState(true); // New loading state

  // Shop State
  const [cart, setCart] = useState<ShopItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // 1. Auth Listener
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // 2. Data Fetching from Supabase
    const fetchData = async () => {
      setIsLoadingInitialData(true);
      try {
        // Fetch Site Config
        let currentSiteConfig: SiteConfig = INITIAL_SITE_CONFIG;
        const { data: configData, error: configError } = await supabase.from('site_config').select('*').single();

        if (configError) {
          if (configError.code !== 'PGRST116') { // PGRST116 means no rows found, which is expected on first run
            console.warn('Error fetching site config (using defaults):', configError.message);
          }
          // Try inserting initial config if missing
         /* if (configError.code === 'PGRST116') {
            const { data: newConfigData, error: insertConfigError } = await supabase.from('site_config').insert({
              id: 'site_settings',
              config_data: INITIAL_SITE_CONFIG
            }).select().single();
            if (insertConfigError) console.error('Error seeding site config:', insertConfigError.message);
            else if (newConfigData) currentSiteConfig = { ...INITIAL_SITE_CONFIG, ...newConfigData.config_data };
          }*/
        } else if (configData) {
          currentSiteConfig = { ...INITIAL_SITE_CONFIG, ...configData.config_data };
        }
        setSiteConfig(currentSiteConfig);

        // Fetch Projects
        const { data: projectData, error: projectError } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
        if (projectError) {
          console.warn('Error fetching projects (using defaults):', projectError.message);
          setProjects(INITIAL_PROJECTS);
        } else if (projectData && projectData.length > 0) {
          const mappedProjects: Project[] = projectData.map((p: any) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            imageUrl: p.image_url,
            videoUrl: p.video_url,
            galleryUrls: p.gallery_urls,
            description: p.description,
            client: p.client,
            year: p.year
          }));
          setProjects(mappedProjects);
        } else {
          setProjects(INITIAL_PROJECTS); // Fallback if empty DB
        }

        // Fetch Products
        const { data: productData, error: productError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (productError) {
          console.warn('Error fetching products (using defaults):', productError.message);
          setProducts(INITIAL_SHOP_ITEMS);
        } else if (productData && productData.length > 0) {
          const mappedProducts: ShopItem[] = productData.map((p: any) => ({
            id: p.id,
            title: p.title,
            price: p.price,
            imageUrl: p.image_url,
            type: p.type,
            description: p.description,
            videoUrl: p.video_url,
            galleryUrls: p.gallery_urls
          }));
          setProducts(mappedProducts);
        } else {
          setProducts(INITIAL_SHOP_ITEMS);
        }

        // Fetch Team Members
        const { data: teamData, error: teamError } = await supabase.from('team_members').select('*').order('created_at', { ascending: true });
        if (teamError) {
          console.warn('Error fetching team members (using defaults):', teamError.message);
          setTeam(INITIAL_TEAM);
        } else if (teamData && teamData.length > 0) {
          const mappedTeam: TeamMember[] = teamData.map((m: any) => ({
            id: m.id,
            name: m.name,
            role: m.role,
            imageUrl: m.image_url,
            bio: m.bio
          }));
          setTeam(mappedTeam);
        } else {
          setTeam(INITIAL_TEAM);
        }

        // Fetch Leads (only if admin)
        if (session) {
          const { data: leadsData, error: leadsError } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
          if (leadsError) console.warn('Error fetching leads:', leadsError.message);
          if (leadsData) {
            const adaptedLeads = leadsData.map((l: any) => ({
              id: l.id,
              date: new Date(l.created_at).toLocaleString(),
              answers: l.data
            }));
            setSocialResponses(adaptedLeads);
          }
        }

      } catch (error) {
        console.error('Critical error during initial data fetch:', error);
        // Ensure app handles catastrophic failure by using defaults (already set via initial state or fallbacks above)
        setSiteConfig(INITIAL_SITE_CONFIG); // Last resort fallback
      } finally {
        setIsLoadingInitialData(false);
      }
    };

    fetchData();

    return () => subscription.unsubscribe();
  }, [session]);

  const addToCart = (item: ShopItem) => {
    setCart([...cart, item]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  // Mock Login/Logout for SHOP (Not Admin)
  const handleClientLogin = (userData: User) => setUser(userData);
  const handleClientLogout = () => setUser(null);

  const handleSocialFormSubmit = async (response: SocialFormResponse) => {
    // Optimistic update
    setSocialResponses([response, ...socialResponses]);

    // Save to Supabase
    const { error } = await supabase.from('leads').insert({
      data: response.answers,
      created_at: new Date().toISOString()
    });

    if (error) console.error('Error saving lead:', error);
  };

  // Show loading spinner while initial data is being fetched
  if (isLoadingInitialData || !siteConfig) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="animate-spin text-mira-red" size={48} />
      </div>
    );
  }

  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        <CookieBanner />
        <ScrollToTopButton />
        <div className="flex flex-col min-h-screen font-sans text-gray-100 bg-mira-dark antialiased selection:bg-mira-red selection:text-white">
          <Navbar isShopEnabled={siteConfig.shop.enabled} />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home featuredProjects={projects} config={siteConfig.home} contactInfo={siteConfig.contact} isShopEnabled={siteConfig.shop.enabled} />} />
              <Route path="/about" element={<About config={siteConfig.about} team={team} />} />
              <Route path="/portfolio" element={<Portfolio projects={projects} />} />
              <Route
                path="/shop"
                element={
                  siteConfig.shop.enabled ? (
                    <Shop
                      products={products}
                      cart={cart}
                      addToCart={addToCart}
                      isCartOpen={isCartOpen}
                      setIsCartOpen={setIsCartOpen}
                      removeFromCart={removeFromCart}
                      user={user}
                      onLogin={handleClientLogin}
                      onLogout={handleClientLogout}
                    />
                  ) : <Navigate to="/" replace />
                }
              />
              <Route path="/contact" element={<Contact config={siteConfig.contact} />} />

              <Route
                path="/social-strategy"
                element={
                  <SocialForm
                    config={siteConfig.socialForm}
                    onSubmit={handleSocialFormSubmit}
                  />
                }
              />

              {/* Legal Routes */}
              <Route path="/legal" element={<Legal />} />

              {/* Admin Routes */}
              <Route path="/login" element={<Login />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute session={session}>
                    <Admin
                      projects={projects}
                      setProjects={setProjects}
                      products={products}
                      setProducts={setProducts}
                      team={team}
                      setTeam={setTeam}
                      siteConfig={siteConfig}
                      setSiteConfig={setSiteConfig}
                      socialResponses={socialResponses}
                    />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer contactInfo={siteConfig.contact} />
        </div>
      </Router>
    </HelmetProvider>
  );
};

export default App;