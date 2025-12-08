import React, { useState, useEffect, useLayoutEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { supabase } from './src/integrations/supabase/client'; // Corrected import path
import { Session } from '@supabase/supabase-js';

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
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [products, setProducts] = useState<ShopItem[]>(INITIAL_SHOP_ITEMS);
  const [team, setTeam] = useState<TeamMember[]>(INITIAL_TEAM);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(INITIAL_SITE_CONFIG);
  const [socialResponses, setSocialResponses] = useState<SocialFormResponse[]>([]);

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

    // 2. Data Fetching from Supabase (Example for Projects)
    // NOTE: If tables don't exist, this will fail gracefully or show errors in console.
    const fetchData = async () => {
        // Fetch Site Config
        const { data: configData, error: configError } = await supabase.from('site_config').select('*').single();
        if (configError && configError.code !== 'PGRST116') { // PGRST116 means no rows found
            console.error('Error fetching site config:', configError);
        }
        if (configData) {
            setSiteConfig(configData.config_data);
        } else {
            // If no config exists, insert the initial one
            const { data: newConfigData, error: insertConfigError } = await supabase.from('site_config').insert({
                id: 'site_settings', // Fixed ID for single config row
                config_data: INITIAL_SITE_CONFIG
            }).select().single();
            if (insertConfigError) console.error('Error inserting initial site config:', insertConfigError);
            if (newConfigData) setSiteConfig(newConfigData.config_data);
        }

        // Fetch Projects
        const { data: projectData, error: projectError } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
        if (projectError) console.error('Error fetching projects:', projectError);
        if (projectData && projectData.length > 0) setProjects(projectData as Project[]);

        // Fetch Products
        const { data: productData, error: productError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (productError) console.error('Error fetching products:', productError);
        if (productData && productData.length > 0) setProducts(productData as ShopItem[]);

        // Fetch Team (if needed from DB, currently from constants)
        // const { data: teamData, error: teamError } = await supabase.from('team_members').select('*');
        // if (teamError) console.error('Error fetching team:', teamError);
        // if (teamData && teamData.length > 0) setTeam(teamData as TeamMember[]);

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