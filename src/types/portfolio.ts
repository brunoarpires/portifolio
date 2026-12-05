export interface Personal {
  name: string;
  role: string;
  summary: string;
  linkedin: string;
  email: string;
  badges: string[];
}

export interface Experience {
  id: number;
  role: string;
  company: string;
  period: string;
  description: string;
  iconType: string;
}

export interface Skill {
  name: string;
  iconType: string;
}

export interface Education {
  id: number;
  institution: string;
  course: string;
  period: string;
  status: string;
}

export interface Course {
  id: number;
  institution: string;
  course: string;
  duration: string;
  status: string;
}

export type ProjectImageLayout = 'desktop' | 'mobile';

export interface ProjectImage {
  src: string;
  alt: string;
  label?: string;
  /** Apresentação no carrossel. Padrão: desktop. */
  layout?: ProjectImageLayout;
}

export interface ProjectSubcategory {
  label: string;
  description?: string;
}

export interface Project {
  id: number;
  title: string;
  /** Subcategoria dentro de Projetos (ex.: "Pessoais", "Freelance", "Empresa"). */
  subcategory: string;
  type: string;
  description: string;
  highlights?: string[];
  tags: string[];
  link: string;
  image: string;
  gallery?: ProjectImage[];
  /** Se true, mostra a nota explicativa sobre PWA nos Detalhes técnicos. */
  isPwa?: boolean;
}

export interface PortfolioData {
  personal: Personal;
  experiences: Experience[];
  skills: Skill[];
  education: Education[];
  courses: Course[];
  projectSubcategories?: ProjectSubcategory[];
  projects: Project[];
}
