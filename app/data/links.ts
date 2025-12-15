export interface Link {
  id: string;
  title: string;
  url: string;
  icon: string; // Icon name from react-icons
  description: string;
  category: string;
  external?: boolean;
  visible?: boolean; // For link visibility toggle
}

export interface LinkCategory {
  id: string;
  name: string;
  order: number;
}

export const categories: LinkCategory[] = [
  { id: 'connect', name: 'Connect', order: 1 },
  { id: 'services', name: 'Services', order: 2 },
  { id: 'resources', name: 'Resources', order: 3 },
  { id: 'about', name: 'About', order: 4 },
];

export const links: Link[] = [
  // Connect Category
  {
    id: 'consultation',
    title: 'Book a Consultation',
    url: '#',
    icon: 'FaCalendarAlt',
    description: 'Schedule a free discovery call',
    category: 'connect',
    external: false,
  },
  {
    id: 'linkedin',
    title: 'LinkedIn',
    url: '#',
    icon: 'FaLinkedin',
    description: 'Connect with me professionally',
    category: 'connect',
    external: true,
  },
  {
    id: 'contact',
    title: 'Contact Me',
    url: '#',
    icon: 'FaEnvelope',
    description: 'Get in touch via email',
    category: 'connect',
    external: false,
  },
  
  // Services Category
  {
    id: 'services',
    title: 'Services & Solutions',
    url: '#',
    icon: 'FaBullseye',
    description: 'View my consulting services',
    category: 'services',
    external: false,
  },
  {
    id: 'case-studies',
    title: 'Case Studies',
    url: '#',
    icon: 'FaChartBar',
    description: 'Success stories & testimonials',
    category: 'services',
    external: false,
  },
  
  // Resources Category
  {
    id: 'resources',
    title: 'Insurance Resources',
    url: '#',
    icon: 'FaBook',
    description: 'Free guides & downloads',
    category: 'resources',
    external: false,
  },
  {
    id: 'blog',
    title: 'Blog & Insights',
    url: '#',
    icon: 'FaPenFancy',
    description: 'Latest industry insights',
    category: 'resources',
    external: false,
  },
  
  // About Category
  {
    id: 'about',
    title: 'About Me',
    url: '#',
    icon: 'FaUser',
    description: 'Learn more about my background',
    category: 'about',
    external: false,
  },
];


