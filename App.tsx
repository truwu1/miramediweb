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
        // Fetch Site Config
        let currentSiteConfig: SiteConfig = INITIAL_SITE_CONFIG;
        const { data: configData, error: configError } = await supabase.from('site_config').select('*').single();
        if (configError && configError.code !== 'PGRST116') { // PGRST116 means no rows found
            console.error('Error fetching site config:', configError);
        }
        if (configData) {
            // Merge fetched config with initial config to ensure all properties exist
            currentSiteConfig = { ...INITIAL_SITE_CONFIG, ...configData.config_data };
        } else {
            // If no config exists, insert the initial one
            const { data: newConfigData, error: insertConfigError } = await supabase.from('site_config').insert({
                id: 'site_settings', // Fixed ID for single config row
                config_data: INITIAL_SITE_CONFIG
            }).select().single();
            if (insertConfigError) {
                console.error('Error inserting initial site config:', insertConfigError);
            } else if (newConfigData) {
                currentSiteConfig = { ...INITIAL_SITE_CONFIG, ...newConfigData.config_data };
            }
        }
        setSiteConfig(currentSiteConfig);

        // Fetch Projects
        const { data: projectData, error: projectError } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
        if (projectError) console.error('Error fetching projects:', projectError);
        if (projectData && projectData.length > 0) {
            const mappedProjects: Project[] = projectData.map((p: any) => ({
                id: p.id,
                title: p.title,
                category: p.category,
                imageUrl: p.image_url, // Map from snake_case
                videoUrl: p.video_url, // Map from snake_case
                galleryUrls: p.gallery_urls, // Map from snake_case
                description: p.description,
                client: p.client,
                year: p.year
            }));
            setProjects(mappedProjects);
        } else {
            // If no projects in DB, insert initial ones
            const { error: insertProjectsError } = await supabase.from('projects').insert(INITIAL_PROJECTS.map(p => ({
                ...p,
                image_url: p.imageUrl, // Map to DB column names
                video_url: p.videoUrl,
                gallery_urls: p.galleryUrls,
                created_at: new Date().toISOString()
            })));
            if (insertProjectsError) console.error('Error inserting initial projects:', insertProjectsError);
            setProjects(INITIAL_PROJECTS); // Use initial projects as fallback
        }

        // Fetch Products
        const { data: productData, error: productError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (productError) console.error('Error fetching products:', productError);
        if (productData && productData.length > 0) {
            const mappedProducts: ShopItem[] = productData.map((p: any) => ({
                id: p.id,
                title: p.title,
                price: p.price,
                imageUrl: p.image_url, // Map from snake_case
                type: p.type,
                description: p.description,
                videoUrl: p.video_url, // Map from snake_case
                galleryUrls: p.gallery_urls // Map from snake_case
            }));
            setProducts(mappedProducts);
        } else {
            // If no products in DB, insert initial ones
            const { error: insertProductsError } = await supabase.from('products').insert(INITIAL_SHOP_ITEMS.map(s => ({
                ...s,
                image_url: s.imageUrl,
                video_url: s.videoUrl,
                gallery_urls: s.galleryUrls,
                created_at: new Date().toISOString()
            })));
            if (insertProductsError) console.error('Error inserting initial shop items:', insertProductsError);
            setProducts(INITIAL_SHOP_ITEMS); // Use initial shop items as fallback
        }

        // Fetch Team Members
        const { data: teamData, error: teamError } = await supabase.from('team_members').select('*').order('created_at', { ascending: true });
        if (teamError) console.error('Error fetching team members:', teamError);
        if (teamData && teamData.length > 0) {
            const mappedTeam: TeamMember[] = teamData.map((m: any) => ({
                id: m.id,
                name: m.name,
                role: m.role,
                imageUrl: m.image_url, // Map from snake_case
                bio: m.bio
            }));
            setTeam(mappedTeam);
        } else {
            // If no team members in DB, insert initial ones
            const { error: insertTeamError } = await supabase.from('team_members').insert(INITIAL_TEAM.map(m => ({
                ...m,
                image_url: m.imageUrl, // Map to DB column name
                created_at: new Date().toISOString()
            })));
            if (insertTeamError) console.error('Error inserting initial team members:', insertTeamError);
            setTeam(INITIAL_TEAM); // Use initial team as fallback
        }

        // Fetch Leads (only if admin)
        if (session) {
            const { data: leadsData, error: leadsError } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
            if (leadsError) console.error('Error fetching leads:', leadsError);
            if (leadsData) {
                const adaptedLeads = leadsData.map((l: any) => ({
                    id: l.id,
                    date: new Date(l.created_at).toLocaleString(),
                    answers: l.data // Assuming 'data' is a JSONB column
                }));
                setSocialResponses(adaptedLeads);
            }
        }
        setIsLoadingInitialData(false);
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