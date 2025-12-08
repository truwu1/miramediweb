import React, { useState } from 'react';
import { Project, ProjectCategory, ShopItem, TeamMember, SiteConfig, SocialFormResponse, FormQuestion, QuestionType } from '../types';
import { Plus, Trash2, LayoutDashboard, Video, ShoppingBag, Home, FileText, Settings, Edit, X, Image as ImageIcon, ToggleLeft, ToggleRight, Download, MessageSquare, Save, ChevronDown, ChevronUp, GripVertical, AlertCircle, Upload, Loader2, LogOut, Play, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase, uploadFile } from '../src/integrations/supabase/client'; // Corrected import path

interface AdminProps {
    projects: Project[];
    setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
    products: ShopItem[];
    setProducts: React.Dispatch<React.SetStateAction<ShopItem[]>>;
    team: TeamMember[];
    setTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
    siteConfig: SiteConfig;
    setSiteConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
    socialResponses: SocialFormResponse[];
}

type Tab = 'dashboard' | 'content' | 'store' | 'social';
type ContentSection = 'general' | 'home' | 'about' | 'portfolio' | 'team'; // Added 'team'

export const Admin: React.FC<AdminProps> = ({
    projects, setProjects,
    products, setProducts,
    team, setTeam,
    siteConfig, setSiteConfig,
    socialResponses
}) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<Tab>('dashboard');
    const [contentSection, setContentSection] = useState<ContentSection>('general');
    const [socialSubTab, setSocialSubTab] = useState<'responses' | 'builder'>('responses');
    const [isUploading, setIsUploading] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    const [unsavedChanges, setUnsavedChanges] = useState(false); // Track unsaved changes

    // --- STATE FOR EDITORS ---
    // Projects
    const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
    const [newProject, setNewProject] = useState<Partial<Project>>({ category: ProjectCategory.VIDEOCLIPS });
    const [galleryInput, setGalleryInput] = useState("");

    // Products
    const [editingProductId, setEditingProductId] = useState<string | null>(null);
    const [newProduct, setNewProduct] = useState<Partial<ShopItem>>({ type: 'Preset' });
    const [productGalleryInput, setProductGalleryInput] = useState("");

    // Team Members
    const [editingTeamMemberId, setEditingTeamMemberId] = useState<string | null>(null);
    const [newTeamMember, setNewTeamMember] = useState<Partial<TeamMember>>({});

    // Social Builder
    const [newQuestion, setNewQuestion] = useState<Partial<FormQuestion>>({ type: 'text', required: true });

    // --- ACTIONS ---

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/login');
    };

    const handleImageUpload = async (file: File, callback: (url: string) => void) => {
        setIsUploading(true);
        const url = await uploadFile(file);
        setIsUploading(false);
        if (url) callback(url);
        else alert('Error al subir imagen.');
    };

    // 1. Update Local State ONLY
    const handleConfigChange = (section: keyof SiteConfig, key: string, value: any) => {
        setSiteConfig(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
        setUnsavedChanges(true); // Mark as unsaved
    };

    // 2. Persist to Database (Manual Trigger)
    const saveGlobalConfig = async () => {
        setSaveStatus('saving');
        const { error } = await supabase.from('site_config').update({ config_data: siteConfig }).eq('id', 'site_settings');
        if (error) {
            console.error('Error saving site config:', error);
            setSaveStatus('error');
        } else {
            setSaveStatus('saved');
            setUnsavedChanges(false); // Reset unsaved flag
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    const updateDeepConfig = async (section: keyof SiteConfig, subSection: string, index: number, key: string, value: any) => {
        setSaveStatus('saving');
        const newSection = { ...siteConfig[section] } as any;
        newSection[subSection][index][key] = value;

        const updatedConfig = {
            ...siteConfig,
            [section]: newSection
        };
        setSiteConfig(updatedConfig);

        const { error } = await supabase.from('site_config').update({ config_data: updatedConfig }).eq('id', 'site_settings');
        if (error) {
            console.error('Error saving site config:', error);
            setSaveStatus('error');
        } else {
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    // CSV Export
    const downloadCSV = () => {
        if (socialResponses.length === 0) return;

        // 1. Get all unique question labels (headers)
        const allLabels = new Set<string>();
        socialResponses.forEach(r => Object.keys(r.answers).forEach(k => allLabels.add(k)));
        const headers = ['ID', 'Fecha', ...Array.from(allLabels)];

        // 2. Build Rows
        const rows = socialResponses.map(r => {
            const rowData = [
                r.id,
                r.date,
                ...Array.from(allLabels).map(label => `"${(r.answers[label] || '').replace(/"/g, '""')}"`)
            ];
            return rowData.join(',');
        });

        // 3. Create CSV Content
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `mira_leads_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // --- CRUD LOGIC (Projects) ---

    const handleAddProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProject.title || !newProject.imageUrl) return;
        setSaveStatus('saving');
        const galleryUrls = galleryInput.split('\n').map(u => u.trim()).filter(u => u !== '');
        const projectData = {
            title: newProject.title!,
            category: newProject.category as ProjectCategory,
            image_url: newProject.imageUrl!, // Changed to image_url for DB
            video_url: newProject.videoUrl, // Changed to video_url for DB
            gallery_urls: galleryUrls.length > 0 ? galleryUrls : undefined, // Changed to gallery_urls for DB
            description: newProject.description || '',
            client: newProject.client,
            year: newProject.year || '2025',
        };

        if (editingProjectId) {
            const { error } = await supabase.from('projects').update(projectData).eq('id', editingProjectId);
            if (error) {
                console.error('Error updating project:', error);
                setSaveStatus('error');
            } else {
                setProjects(projects.map(p => p.id === editingProjectId ? { ...p, ...projectData, id: editingProjectId, imageUrl: projectData.image_url, videoUrl: projectData.video_url, galleryUrls: projectData.gallery_urls } as Project : p));
                setEditingProjectId(null);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        } else {
            const { data, error } = await supabase.from('projects').insert({ ...projectData, created_at: new Date().toISOString() }).select();
            if (error) {
                console.error('Error adding project:', error);
                setSaveStatus('error');
            } else if (data) {
                setProjects([{ id: data[0].id, ...projectData, imageUrl: projectData.image_url, videoUrl: projectData.video_url, galleryUrls: projectData.gallery_urls } as Project, ...projects]);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
        setNewProject({ category: ProjectCategory.VIDEOCLIPS });
        setGalleryInput("");
    };

    const handleDeleteProject = async (id: string) => {
        if (window.confirm('¿Borrar proyecto?')) {
            setSaveStatus('saving');
            const { error } = await supabase.from('projects').delete().eq('id', id);
            if (error) {
                console.error('Error deleting project:', error);
                setSaveStatus('error');
            } else {
                setProjects(projects.filter(p => p.id !== id));
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
    };

    // --- CRUD LOGIC (Products) ---
    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newProduct.title || !newProduct.price) return;
        setSaveStatus('saving');
        const galleryUrls = productGalleryInput.split('\n').map(u => u.trim()).filter(u => u !== '');
        const productData = {
            title: newProduct.title!,
            price: parseFloat(newProduct.price as any),
            type: newProduct.type as any,
            image_url: newProduct.imageUrl || '', // Changed to image_url for DB
            description: newProduct.description,
            video_url: newProduct.videoUrl, // Changed to video_url for DB
            gallery_urls: galleryUrls.length > 0 ? galleryUrls : undefined, // Changed to gallery_urls for DB
        };

        if (editingProductId) {
            const { error } = await supabase.from('products').update(productData).eq('id', editingProductId);
            if (error) {
                console.error('Error updating product:', error);
                setSaveStatus('error');
            } else {
                setProducts(products.map(p => p.id === editingProductId ? { ...p, ...productData, id: editingProductId, imageUrl: productData.image_url, videoUrl: productData.video_url, galleryUrls: productData.gallery_urls } as ShopItem : p));
                setEditingProductId(null);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        } else {
            const { data, error } = await supabase.from('products').insert({ ...productData, created_at: new Date().toISOString() }).select();
            if (error) {
                console.error('Error adding product:', error);
                setSaveStatus('error');
            } else if (data) {
                setProducts([{ id: data[0].id, ...productData, imageUrl: productData.image_url, videoUrl: productData.video_url, galleryUrls: productData.gallery_urls } as ShopItem, ...products]);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
        setNewProduct({ type: 'Preset' });
        setProductGalleryInput("");
    };

    const handleDeleteProduct = async (id: string) => {
        if (window.confirm('¿Borrar producto?')) {
            setSaveStatus('saving');
            const { error } = await supabase.from('products').delete().eq('id', id);
            if (error) {
                console.error('Error deleting product:', error);
                setSaveStatus('error');
            } else {
                setProducts(products.filter(p => p.id !== id));
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
    };

    // --- CRUD LOGIC (Team Members) ---
    const handleAddTeamMember = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTeamMember.name || !newTeamMember.role || !newTeamMember.imageUrl) return;
        setSaveStatus('saving');
        const memberData = {
            name: newTeamMember.name!,
            role: newTeamMember.role!,
            image_url: newTeamMember.imageUrl!, // Map to DB column name
            bio: newTeamMember.bio || '',
        };

        if (editingTeamMemberId) {
            const { error } = await supabase.from('team_members').update(memberData).eq('id', editingTeamMemberId);
            if (error) {
                console.error('Error updating team member:', error);
                setSaveStatus('error');
            } else {
                setTeam(team.map(m => m.id === editingTeamMemberId ? { ...m, ...memberData, id: editingTeamMemberId, imageUrl: memberData.image_url } as TeamMember : m));
                setEditingTeamMemberId(null);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        } else {
            const { data, error } = await supabase.from('team_members').insert({ ...memberData, created_at: new Date().toISOString() }).select();
            if (error) {
                console.error('Error adding team member:', error);
                setSaveStatus('error');
            } else if (data) {
                setTeam([{ id: data[0].id, ...memberData, imageUrl: memberData.image_url } as TeamMember, ...team]);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
        setNewTeamMember({});
    };

    const handleDeleteTeamMember = async (id: string) => {
        if (window.confirm('¿Borrar miembro del equipo?')) {
            setSaveStatus('saving');
            const { error } = await supabase.from('team_members').delete().eq('id', id);
            if (error) {
                console.error('Error deleting team member:', error);
                setSaveStatus('error');
            } else {
                setTeam(team.filter(m => m.id !== id));
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 2000);
            }
        }
    };

    // --- SOCIAL BUILDER LOGIC ---
    const addQuestion = async () => {
        setSaveStatus('saving');
        const newId = `q${Date.now()}`;
        const q: FormQuestion = {
            id: newId,
            label: newQuestion.label || 'Nueva Pregunta',
            type: newQuestion.type || 'text',
            required: newQuestion.required || false,
            placeholder: newQuestion.placeholder,
            options: newQuestion.type === 'select' || newQuestion.type === 'radio' ? ['Opción 1', 'Opción 2'] : undefined
        };

        const updatedConfig = {
            ...siteConfig,
            socialForm: {
                ...siteConfig.socialForm,
                questions: [...siteConfig.socialForm.questions, q]
            }
        };
        setSiteConfig(updatedConfig);

        const { error } = await supabase.from('site_config').update({ config_data: updatedConfig }).eq('id', 'site_settings');
        if (error) {
            console.error('Error adding question:', error);
            setSaveStatus('error');
        } else {
            setNewQuestion({ type: 'text', required: true });
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    const removeQuestion = async (id: string) => {
        setSaveStatus('saving');
        const updatedConfig = {
            ...siteConfig,
            socialForm: {
                ...siteConfig.socialForm,
                questions: siteConfig.socialForm.questions.filter(q => q.id !== id)
            }
        };
        setSiteConfig(updatedConfig);

        const { error } = await supabase.from('site_config').update({ config_data: updatedConfig }).eq('id', 'site_settings');
        if (error) {
            console.error('Error removing question:', error);
            setSaveStatus('error');
        } else {
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
        }
    };

    return (
        <div className="pt-32 min-h-screen bg-gray-900 px-4 pb-12 text-white font-sans">
            <div className="max-w-7xl mx-auto">

                {/* HEADER */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4 border-b border-white/10 pb-6">
                    <div className="flex items-center gap-4">
                        <LayoutDashboard className="text-mira-red" size={32} />
                        <div>
                            <h1 className="font-display font-bold text-3xl">Mira CMS</h1>
                            <p className="text-gray-500 text-sm">Gestiona el contenido de tu web en tiempo real.</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Manual Save Button - Only visible if unsaved changes exist or status is not idle */}
                        {unsavedChanges && (
                            <button
                                onClick={saveGlobalConfig}
                                className="flex items-center gap-2 px-6 py-2 bg-mira-red hover:bg-red-600 rounded-lg text-white font-bold transition-all animate-pulse"
                            >
                                <Save size={18} /> Guardar Cambios
                            </button>
                        )}

                        {saveStatus === 'saving' && (
                            <span className="text-blue-400 text-sm font-bold flex items-center gap-2">
                                <Loader2 size={16} className="animate-spin" /> Guardando...
                            </span>
                        )}
                        {saveStatus === 'saved' && (
                            <span className="text-green-500 text-sm font-bold flex items-center gap-2">
                                <Save size={16} /> Guardado
                            </span>
                        )}
                        {saveStatus === 'error' && (
                            <span className="text-red-500 text-sm font-bold flex items-center gap-2">
                                <AlertCircle size={16} /> Error al guardar
                            </span>
                        )}
                        <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors">
                            <LogOut size={16} /> Salir
                        </button>
                    </div>
                </div>

                {/* MAIN NAVIGATION */}
                <div className="flex flex-wrap gap-2 mb-8">
                    <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'dashboard' ? 'bg-mira-red text-white' : 'bg-black text-gray-400 hover:text-white'}`}>
                        <Settings size={18} /> Config. Global
                    </button>
                    <button onClick={() => setActiveTab('content')} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'content' ? 'bg-mira-red text-white' : 'bg-black text-gray-400 hover:text-white'}`}>
                        <Edit size={18} /> Contenidos y SEO
                    </button>
                    <button onClick={() => setActiveTab('store')} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'store' ? 'bg-mira-red text-white' : 'bg-black text-gray-400 hover:text-white'}`}>
                        <ShoppingBag size={18} /> Tienda
                    </button>
                    <button onClick={() => setActiveTab('social')} className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all ${activeTab === 'social' ? 'bg-mira-red text-white' : 'bg-black text-gray-400 hover:text-white'}`}>
                        <MessageSquare size={18} /> Leads & Social
                    </button>
                </div>

                <div className="bg-black border border-white/10 rounded-2xl p-6 md:p-8 min-h-[600px]">

                    {/* === TAB: DASHBOARD (GLOBAL SETTINGS) === */}
                    {activeTab === 'dashboard' && (
                        <div className="space-y-8 animate-fade-in-up">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Status Card */}
                                <div className="bg-zinc-900 p-6 rounded-xl border border-white/5">
                                    <h3 className="font-bold text-xl mb-4 text-white flex items-center gap-2">
                                        <ShoppingBag className="text-mira-red" /> Estado de la Tienda
                                    </h3>
                                    <div className="flex items-center justify-between p-4 bg-black rounded-lg border border-white/10">
                                        <div>
                                            <p className="font-bold text-white">Módulo de Tienda</p>
                                            <p className="text-xs text-gray-500">
                                                {siteConfig.shop.enabled ? 'Visible en Navbar y Home' : 'Oculto en toda la web'}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleConfigChange('shop', 'enabled', !siteConfig.shop.enabled)}
                                            className={`transition-colors ${siteConfig.shop.enabled ? 'text-green-500' : 'text-gray-500'}`}
                                        >
                                            {siteConfig.shop.enabled ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Contact Info */}
                                <div className="bg-zinc-900 p-6 rounded-xl border border-white/5">
                                    <h3 className="font-bold text-xl mb-4 text-white">Información de Contacto</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs text-gray-500 uppercase font-bold">Email</label>
                                            <input
                                                type="text"
                                                className="w-full bg-black border border-white/10 rounded p-2 text-white"
                                                value={siteConfig.contact.email}
                                                onChange={(e) => handleConfigChange('contact', 'email', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 uppercase font-bold">Teléfono</label>
                                            <input
                                                type="text"
                                                className="w-full bg-black border border-white/10 p-2 rounded text-white"
                                                value={siteConfig.contact.phone}
                                                onChange={(e) => handleConfigChange('contact', 'phone', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 uppercase font-bold">Dirección</label>
                                            <input
                                                type="text"
                                                className="w-full bg-black border border-white/10 p-2 rounded text-white"
                                                value={siteConfig.contact.address}
                                                onChange={(e) => handleConfigChange('contact', 'address', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* === TAB: CONTENT (SEO & TEXTS) === */}
                    {activeTab === 'content' && (
                        <div className="space-y-6 animate-fade-in-up">
                            <div className="flex gap-2 border-b border-white/10 pb-4 overflow-x-auto">
                                <button onClick={() => setContentSection('general')} className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${contentSection === 'general' ? 'bg-white text-black' : 'text-gray-500'}`}>SEO General</button>
                                <button onClick={() => setContentSection('home')} className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${contentSection === 'home' ? 'bg-white text-black' : 'text-gray-500'}`}>Home</button>
                                <button onClick={() => setContentSection('about')} className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${contentSection === 'about' ? 'bg-white text-black' : 'text-gray-500'}`}>Nosotros</button>
                                <button onClick={() => setContentSection('team')} className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${contentSection === 'team' ? 'bg-white text-black' : 'text-gray-500'}`}>Equipo</button> {/* New button */}
                                <button onClick={() => setContentSection('portfolio')} className={`px-4 py-1 rounded-full text-xs font-bold uppercase ${contentSection === 'portfolio' ? 'bg-white text-black' : 'text-gray-500'}`}>Portfolio (Lista)</button>
                            </div>

                            {contentSection === 'general' && (
                                <div className="max-w-2xl space-y-4">
                                    <h3 className="text-xl font-bold text-mira-red mb-4">Optimización SEO (Metadatos)</h3>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Título del Sitio (Browser Tab)</label>
                                        <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.seoTitle} onChange={(e) => handleConfigChange('home', 'seoTitle', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Meta Descripción (Google)</label>
                                        <textarea rows={3} className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.seoDescription} onChange={(e) => handleConfigChange('home', 'seoDescription', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Keywords (Separadas por comas)</label>
                                        <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.seoKeywords} onChange={(e) => handleConfigChange('home', 'seoKeywords', e.target.value)} />
                                    </div>
                                </div>
                            )}

                            {contentSection === 'home' && (
                                <div className="max-w-2xl space-y-4">
                                    <h3 className="text-xl font-bold text-mira-red mb-4">Hero Section</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Título Línea 1</label>
                                            <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.heroTitle1} onChange={(e) => handleConfigChange('home', 'heroTitle1', e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Título Línea 2</label>
                                            <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.heroTitle2} onChange={(e) => handleConfigChange('home', 'heroTitle2', e.target.value)} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Subtítulo</label>
                                        <textarea className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.subtext} onChange={(e) => handleConfigChange('home', 'subtext', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">URL Video de Fondo (mp4 link)</label>
                                        <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.home.videoUrl} onChange={(e) => handleConfigChange('home', 'videoUrl', e.target.value)} />
                                    </div>
                                </div>
                            )}

                            {contentSection === 'about' && (
                                <div className="max-w-2xl space-y-4">
                                    <h3 className="text-xl font-bold text-mira-red mb-4">Sección Nosotros</h3>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Título Misión</label>
                                        <input type="text" className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.about.missionTitle} onChange={(e) => handleConfigChange('about', 'missionTitle', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Texto Misión</label>
                                        <textarea rows={4} className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.about.missionText} onChange={(e) => handleConfigChange('about', 'missionText', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 mb-1">Texto Visión</label>
                                        <textarea rows={3} className="w-full bg-zinc-900 border border-white/10 p-3 rounded text-white" value={siteConfig.about.visionText} onChange={(e) => handleConfigChange('about', 'visionText', e.target.value)} />
                                    </div>
                                </div>
                            )}

                            {contentSection === 'team' && ( // New Team Management Section
                                <div className="space-y-6">
                                    {/* Team Member Form */}
                                    <div className="bg-zinc-900 p-6 rounded-xl border border-white/5">
                                        <h3 className="font-bold mb-4 flex items-center gap-2">
                                            <Users size={20} className="text-mira-red" /> {editingTeamMemberId ? 'Editar Miembro' : 'Nuevo Miembro del Equipo'}
                                        </h3>
                                        <form onSubmit={handleAddTeamMember} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input placeholder="Nombre" required value={newTeamMember.name || ''} onChange={e => setNewTeamMember({ ...newTeamMember, name: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                            <input placeholder="Rol (Ej: Director, Diseñador)" required value={newTeamMember.role || ''} onChange={e => setNewTeamMember({ ...newTeamMember, role: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                            <div className="flex gap-2 md:col-span-2">
                                                <input placeholder="Imagen URL" required value={newTeamMember.imageUrl || ''} onChange={e => setNewTeamMember({ ...newTeamMember, imageUrl: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white flex-1" />
                                                <label className="bg-zinc-800 p-2 rounded cursor-pointer border border-white/10 flex items-center justify-center">
                                                    {isUploading ? <Loader2 size={20} className="animate-spin text-white/50" /> : <Upload size={20} />}
                                                    <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], url => setNewTeamMember({ ...newTeamMember, imageUrl: url }))} />
                                                </label>
                                            </div>
                                            <textarea placeholder="Biografía (Opcional)" className="md:col-span-2 bg-black border border-white/10 p-2 rounded text-white" rows={2} value={newTeamMember.bio || ''} onChange={e => setNewTeamMember({ ...newTeamMember, bio: e.target.value })} />
                                            <button type="submit" className="md:col-span-2 bg-mira-red py-2 rounded font-bold text-white hover:bg-red-600 transition-colors">Guardar Miembro</button>
                                        </form>
                                    </div>

                                    {/* Team Member List */}
                                    <div className="grid grid-cols-1 gap-2">
                                        {team.map(member => (
                                            <div key={member.id} className="flex justify-between items-center bg-zinc-900 p-3 rounded border border-white/5">
                                                <div className="flex items-center gap-3">
                                                    <img src={member.imageUrl} className="w-10 h-10 object-cover rounded" />
                                                    <div>
                                                        <span className="font-bold text-sm">{member.name}</span>
                                                        <p className="text-xs text-gray-500">{member.role}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => { setEditingTeamMemberId(member.id); setNewTeamMember(member); }} className="text-blue-400"><Edit size={16} /></button>
                                                    <button onClick={() => handleDeleteTeamMember(member.id)} className="text-red-500"><Trash2 size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {contentSection === 'portfolio' && (
                                <div className="space-y-6">
                                    {/* Project Form */}
                                    <div className="bg-zinc-900 p-6 rounded-xl border border-white/5">
                                        <h3 className="font-bold mb-4">{editingProjectId ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h3>
                                        <form onSubmit={handleAddProject} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input placeholder="Título" required value={newProject.title || ''} onChange={e => setNewProject({ ...newProject, title: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                            <select value={newProject.category} onChange={e => setNewProject({ ...newProject, category: e.target.value as ProjectCategory })} className="bg-black border border-white/10 p-2 rounded text-white">
                                                {Object.values(ProjectCategory).map(c => <option key={c} value={c}>{c}</option>)}
                                            </select>
                                            <div className="flex gap-2">
                                                <input placeholder="Imagen URL" required value={newProject.imageUrl || ''} onChange={e => setNewProject({ ...newProject, imageUrl: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white flex-1" />
                                                <label className="bg-zinc-800 p-2 rounded cursor-pointer border border-white/10"><Upload size={20} /> <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], url => setNewProject({ ...newProject, imageUrl: url }))} /></label>
                                            </div>
                                            <input placeholder="Video URL (Opcional)" value={newProject.videoUrl || ''} onChange={e => setNewProject({ ...newProject, videoUrl: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                            <textarea placeholder="Descripción" className="md:col-span-2 bg-black border border-white/10 p-2 rounded text-white" rows={2} value={newProject.description || ''} onChange={e => setNewProject({ ...newProject, description: e.target.value })} />
                                            <textarea placeholder="Galería (URLs por línea)" className="md:col-span-2 bg-black border border-white/10 p-2 rounded text-white text-xs font-mono" rows={2} value={galleryInput} onChange={e => setGalleryInput(e.target.value)} />
                                            <button type="submit" className="md:col-span-2 bg-mira-red py-2 rounded font-bold text-white hover:bg-red-600 transition-colors">Guardar Proyecto</button>
                                        </form>
                                    </div>

                                    {/* Project List */}
                                    <div className="grid grid-cols-1 gap-2">
                                        {projects.map(p => (
                                            <div key={p.id} className="flex justify-between items-center bg-zinc-900 p-3 rounded border border-white/5">
                                                <div className="flex items-center gap-3">
                                                    <img src={p.imageUrl} className="w-10 h-10 object-cover rounded" />
                                                    <span className="font-bold text-sm">{p.title}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => { setEditingProjectId(p.id); setNewProject(p); setGalleryInput(p.galleryUrls?.join('\n') || '') }} className="text-blue-400"><Edit size={16} /></button>
                                                    <button onClick={() => handleDeleteProject(p.id)} className="text-red-500"><Trash2 size={16} /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* === TAB: STORE (PRODUCTS) === */}
                    {activeTab === 'store' && (
                        <div className="space-y-6 animate-fade-in-up">
                            <div className="bg-zinc-900 p-6 rounded-xl border border-white/5">
                                <h3 className="font-bold mb-4">{editingProductId ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                                <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <input placeholder="Nombre Producto" required value={newProduct.title || ''} onChange={e => setNewProduct({ ...newProduct, title: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                    <input type="number" step="0.01" placeholder="Precio" required value={newProduct.price || ''} onChange={e => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                    <select value={newProduct.type} onChange={e => setNewProduct({ ...newProduct, type: e.target.value as any })} className="bg-black border border-white/10 p-2 rounded text-white">
                                        <option value="Preset">Preset</option><option value="LUT">LUT</option><option value="Merch">Merch</option>
                                    </select>
                                    <div className="flex gap-2">
                                        <input placeholder="Imagen Principal URL" required value={newProduct.imageUrl || ''} onChange={e => setNewProduct({ ...newProduct, imageUrl: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white flex-1" />
                                        <label className="bg-zinc-800 p-2 rounded cursor-pointer border border-white/10"><Upload size={20} /> <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0], url => setNewProduct({ ...newProduct, imageUrl: url }))} /></label>
                                    </div>
                                    <input placeholder="Video Preview URL" value={newProduct.videoUrl || ''} onChange={e => setNewProduct({ ...newProduct, videoUrl: e.target.value })} className="bg-black border border-white/10 p-2 rounded text-white" />
                                    <textarea placeholder="Descripción" className="md:col-span-2 bg-black border border-white/10 p-2 rounded text-white" rows={2} value={newProduct.description || ''} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} />
                                    <textarea placeholder="Galería (URLs por línea)" className="md:col-span-2 bg-black border border-white/10 p-2 rounded text-white text-xs font-mono" rows={2} value={productGalleryInput} onChange={e => setProductGalleryInput(e.target.value)} />
                                    <button type="submit" className="md:col-span-2 bg-mira-red py-2 rounded font-bold text-white hover:bg-red-600 transition-colors">Guardar Producto</button>
                                </form>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {products.map(p => (
                                    <div key={p.id} className="bg-zinc-900 border border-white/5 p-4 rounded-lg flex flex-col gap-2 relative group">
                                        <img src={p.imageUrl} className="w-full h-32 object-cover rounded" />
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-sm">{p.title}</h4>
                                                <span className="text-xs text-mira-red font-mono">{p.price}€</span>
                                            </div>
                                            <span className="text-[10px] bg-black px-2 py-1 rounded border border-white/10">{p.type}</span>
                                        </div>
                                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setEditingProductId(p.id); setNewProduct(p); setProductGalleryInput(p.galleryUrls?.join('\n') || '') }} className="bg-blue-500 p-1 rounded text-white"><Edit size={14} /></button>
                                            <button onClick={() => handleDeleteProduct(p.id)} className="bg-red-500 p-1 rounded text-white"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* === TAB: SOCIAL & LEADS === */}
                    {activeTab === 'social' && (
                        <div className="animate-fade-in-up">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex gap-2">
                                    <button onClick={() => setSocialSubTab('responses')} className={`px-4 py-2 rounded-full text-sm font-bold ${socialSubTab === 'responses' ? 'bg-white text-black' : 'bg-zinc-900 text-gray-500'}`}>Respuestas</button>
                                    <button onClick={() => setSocialSubTab('builder')} className={`px-4 py-2 rounded-full text-sm font-bold ${socialSubTab === 'builder' ? 'bg-white text-black' : 'bg-zinc-900 text-gray-500'}`}>Constructor Formulario</button>
                                </div>
                                {socialSubTab === 'responses' && (
                                    <button onClick={downloadCSV} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm font-bold transition-colors">
                                        <Download size={16} /> CSV Export
                                    </button>
                                )}
                            </div>

                            {socialSubTab === 'responses' ? (
                                <div className="overflow-x-auto bg-zinc-900 rounded-xl border border-white/10">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-black text-gray-400 uppercase font-bold text-xs border-b border-white/10">
                                            <tr>
                                                <th className="p-4">Fecha</th>
                                                <th className="p-4">ID</th>
                                                <th className="p-4">Datos (Preview)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {socialResponses.map(r => (
                                                <tr key={r.id} className="hover:bg-white/5">
                                                    <td className="p-4 text-gray-400 whitespace-nowrap">{r.date}</td>
                                                    <td className="p-4 font-mono text-xs text-gray-500">{r.id.slice(0, 8)}...</td>
                                                    <td className="p-4">
                                                        <div className="max-h-20 overflow-y-auto text-xs font-mono text-gray-300">
                                                            {Object.entries(r.answers).slice(0, 3).map(([k, v]) => (
                                                                <div key={k}><span className="text-mira-red">{k}:</span> {v}</div>
                                                            ))}
                                                            {Object.keys(r.answers).length > 3 && <span className="text-gray-600">...más datos en CSV</span>}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {socialResponses.length === 0 && (
                                                <tr><td colSpan={3} className="p-8 text-center text-gray-500">No hay respuestas registradas aún.</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Question List */}
                                    <div className="space-y-4">
                                        <h3 className="font-bold text-lg mb-2">Preguntas Activas</h3>
                                        {siteConfig.socialForm.questions.map((q, idx) => (
                                            <div key={q.id} className="bg-zinc-900 p-4 rounded border border-white/10 flex justify-between items-center group">
                                                <div>
                                                    <p className="font-bold text-sm">{q.label} {q.required && <span className="text-mira-red">*</span>}</p>
                                                    <p className="text-xs text-gray-500 uppercase">{q.type}</p>
                                                </div>
                                                <button onClick={() => removeQuestion(q.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Add Question Form */}
                                    <div className="bg-zinc-900 p-6 rounded-xl border border-white/5 h-fit">
                                        <h3 className="font-bold text-lg mb-4">Añadir Campo</h3>
                                        <div className="space-y-4">
                                            <input
                                                placeholder="Etiqueta de la pregunta"
                                                className="w-full bg-black border border-white/10 p-2 rounded text-white"
                                                value={newQuestion.label || ''}
                                                onChange={e => setNewQuestion({ ...newQuestion, label: e.target.value })}
                                            />
                                            <div className="flex gap-4">
                                                <select
                                                    className="bg-black border border-white/10 p-2 rounded text-white flex-1"
                                                    value={newQuestion.type}
                                                    onChange={e => setNewQuestion({ ...newQuestion, type: e.target.value as QuestionType })}
                                                >
                                                    <option value="text">Texto Corto</option>
                                                    <option value="textarea">Texto Largo</option>
                                                    <option value="email">Email</option>
                                                    <option value="tel">Teléfono</option>
                                                    <option value="select">Desplegable</option>
                                                    <option value="radio">Selección Única</option>
                                                </select>
                                                <label className="flex items-center gap-2 cursor-pointer bg-black px-4 rounded border border-white/10">
                                                    <input
                                                        type="checkbox"
                                                        checked={newQuestion.required}
                                                        onChange={e => setNewQuestion({ ...newQuestion, required: e.target.checked })}
                                                    />
                                                    <span className="text-sm">Obligatorio</span>
                                                </label>
                                            </div>
                                            <input
                                                placeholder="Placeholder (Ej: Escribe aquí...)"
                                                className="w-full bg-black border border-white/10 p-2 rounded text-white"
                                                value={newQuestion.placeholder || ''}
                                                onChange={e => setNewQuestion({ ...newQuestion, placeholder: e.target.value })}
                                            />
                                            <button
                                                onClick={addQuestion}
                                                disabled={!newQuestion.label}
                                                className="w-full bg-white text-black font-bold py-2 rounded hover:bg-gray-200 disabled:opacity-50"
                                            >
                                                Añadir al Formulario
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};