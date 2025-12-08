
import { Project, ProjectCategory, TeamMember, ShopItem, SiteConfig } from './types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Neon Nights',
    category: ProjectCategory.VIDEOCLIPS,
    imageUrl: 'https://picsum.photos/id/1018/800/600',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-dancing-under-changing-lights-1240-large.mp4',
    description: 'Videoclip musical urbano con estética cyberpunk. Rodado en exteriores nocturnos con iluminación RGB para resaltar el contraste emocional de la letra.',
    client: 'Artista Local',
    year: '2024'
  },
  {
    id: '2',
    title: 'Horizonte Almería',
    category: ProjectCategory.DRONE,
    imageUrl: 'https://picsum.photos/id/1036/800/600',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-desert-road-4252-large.mp4',
    description: 'Tomas aéreas del desierto de Tabernas para campaña turística.',
    client: 'Turismo Almería',
    year: '2023'
  },
  {
    id: '3',
    title: 'Campaña Primavera',
    category: ProjectCategory.PHOTOGRAPHY,
    imageUrl: 'https://picsum.photos/id/338/800/800',
    galleryUrls: [
        'https://picsum.photos/id/338/800/800',
        'https://picsum.photos/id/334/800/800',
        'https://picsum.photos/id/331/800/800',
        'https://picsum.photos/id/325/800/800'
    ],
    description: 'Sesión editorial de moda para marca de ropa. Enfoque en luz natural y texturas orgánicas.',
    client: 'Moda S.L.',
    year: '2024'
  },
  {
    id: '4',
    title: 'Evento Corporativo Tech',
    category: ProjectCategory.VIDEO,
    imageUrl: 'https://picsum.photos/id/60/800/600',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-people-working-in-a-modern-office-4256-large.mp4',
    description: 'Aftermovie de conferencia tecnológica.',
    client: 'TechConf',
    year: '2023'
  },
  {
    id: '5',
    title: 'Documental: Raíces',
    category: ProjectCategory.WIP,
    imageUrl: 'https://picsum.photos/id/204/800/600',
    description: 'Un viaje a través de la cultura local. En producción.',
    year: '2025'
  },
  {
    id: '6',
    title: 'Urban Flow',
    category: ProjectCategory.VIDEOCLIPS,
    imageUrl: 'https://picsum.photos/id/435/800/1000',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-woman-skating-in-the-city-4258-large.mp4',
    description: 'Producción dinámica para banda de rock.',
    client: 'The Band',
    year: '2023'
  }
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 't1',
    name: 'José Antonio Truque',
    role: 'Co-Founder & Director',
    imageUrl: 'https://picsum.photos/id/1005/400/400',
    bio: 'Apasionado por la narrativa visual y la dirección creativa.'
  },
  {
    id: 't2',
    name: 'Socio Co-Fundador',
    role: 'Co-Founder & DOP',
    imageUrl: 'https://picsum.photos/id/1012/400/400',
    bio: 'Experto en iluminación y composición cinematográfica.'
  }
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 's1',
    title: 'Mira Cinematic LUTs',
    price: 29.99,
    imageUrl: 'https://picsum.photos/id/250/500/500',
    type: 'LUT',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    description: 'Pack de 10 LUTs diseñados para dar a tus videos un look cinematográfico instantáneo. Incluye variantes para Log y Rec.709.'
  },
  {
    id: 's2',
    title: 'Urban Photography Presets',
    price: 19.99,
    imageUrl: 'https://picsum.photos/id/349/500/500',
    type: 'Preset',
    description: 'Colección de presets para Lightroom enfocados en fotografía urbana, nocturna y street style. Resalta los neones y las sombras.'
  },
  {
    id: 's3',
    title: 'Camiseta Mira Media - Classic',
    price: 25.00,
    imageUrl: 'https://picsum.photos/id/999/500/500',
    type: 'Merch',
    galleryUrls: [
        'https://picsum.photos/id/999/500/500',
        'https://picsum.photos/id/823/500/500', // Mock back view
        'https://picsum.photos/id/64/500/500' // Mock detail view
    ],
    description: 'Camiseta de algodón 100% orgánico de alto gramaje con el logo de Mira Media bordado. Corte Oversize.'
  }
];

export const INITIAL_SITE_CONFIG: SiteConfig = {
  home: {
    heroTitle1: 'Beyond',
    heroTitle2: 'Reality',
    subtext: 'No solo grabamos video. Diseñamos experiencias visuales que perduran.',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-set-of-lights-in-a-television-studio-33434-large.mp4',
    seoTitle: 'Mira Media | Productora Audiovisual Almería',
    seoDescription: 'Productora audiovisual especializada en videoclips, publicidad, fotografía y cine en Almería. Creamos contenido visual impactante para marcas y artistas.',
    seoKeywords: 'productora audiovisual, almería, videoclips, video corporativo, fotografía, grabación drone, cine publicitario'
  },
  about: {
    missionTitle: 'No solo capturamos imágenes, capturamos el alma del momento.',
    missionText: 'Nuestra misión es clara: dar vida a las historias a través de la lente, inyectando nuestra alma y conocimiento en cada proyecto.',
    visionText: '"Aunque el futuro es incierto, nuestra resolución es firme: intentarlo con todas nuestras fuerzas. En el corazón de Mira Media late el espíritu de la aventura."'
  },
  shop: {
    enabled: true
  },
  contact: {
    email: 'info@miramedia.com',
    phone: '+34 684 065 905',
    address: 'Almería, España'
  },
  socialForm: {
    sellingPoints: [
      {
        title: "Contenido Mensual en 1 Sesión",
        description: "Optimizamos tu tiempo. Grabamos en una sola jornada todo el contenido necesario para cubrir tu presencia digital durante un mes entero.",
        iconName: 'Camera'
      },
      {
        title: "Guionización Estratégica",
        description: "No improvisamos. Asesoramos y guionizamos cada video pensando en tu nicho de mercado para maximizar el impacto.",
        iconName: 'Lightbulb'
      },
      {
        title: "Edición High-End",
        description: "Edición profesional, dinámica y llamativa, acorde a los estándares de retención que demandan TikTok y Reels hoy en día.",
        iconName: 'Wand2'
      },
      {
        title: "Lenguaje Nativo Digital",
        description: "Conocemos qué busca la gente. Ayudamos a transformar la visión que tienes en tu cabeza en un formato que Internet entienda y consuma.",
        iconName: 'Globe'
      }
    ],
    questions: [
      { id: 'q1', label: 'Nombre Completo', type: 'text', required: true, placeholder: 'Tu nombre' },
      { id: 'q2', label: 'Usuario en Redes Sociales', type: 'text', required: true, placeholder: '@usuario' },
      { id: 'q3', label: 'Ubicación', type: 'text', required: true, placeholder: 'Ciudad, País' },
      { id: 'q4', label: 'Email de Contacto', type: 'email', required: true, placeholder: 'ejemplo@correo.com' },
      { id: 'q5', label: 'Número de Contacto', type: 'tel', required: true, placeholder: '+34 600 000 000' },
      { id: 'q6', label: 'Nicho de Mercado', type: 'text', required: true, placeholder: 'Ej: Moda, Fitness, Real Estate...' },
      { id: 'q7', label: '¿Por qué necesitas nuestro servicio?', type: 'textarea', required: true, placeholder: 'Explícanos tu situación actual...' },
      { id: 'q8', label: '¿Cuál es tu objetivo principal?', type: 'textarea', required: true, placeholder: 'Ej: Ganar seguidores, vender un curso, imagen de marca...' },
      { id: 'q9', label: '¿Estarías dispuest@ a invertir 800€ para atraer clientes?', type: 'radio', required: true, options: ['Sí, estoy dispuesto', 'No por el momento', 'Depende de la propuesta'] },
      { id: 'q10', label: 'Presupuesto mensual aproximado', type: 'select', required: true, options: ['+600€/mes', '+1000-2000€/mes', '+3000€/mes'] },
      { id: 'q11', label: 'Comentarios Adicionales', type: 'textarea', required: false, placeholder: 'Cualquier detalle extra...' },
      { id: 'q12', label: '¿Necesitas ayuda en gestión de RRSS?', type: 'radio', required: true, options: ['Sí, gestión completa', 'No, solo contenido', 'Quizás más adelante'] }
    ]
  }
};
