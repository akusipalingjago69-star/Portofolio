export interface Project {
  id: string;
  title: string;
  category: 'Games' | '3D Art' | 'Web Development' | 'Experiments';
  platform?: string;
  status: 'Released' | 'In Development' | 'Prototype' | 'Completed';
  description: string;
  longDescription?: string;
  technologies: string[];
  role: string;
  period: string;
  imageUrl: string;
  image_url?: string;
  videoUrl?: string;
  video_url?: string;
  projectUrl?: string;
  project_url?: string;
  githubUrl?: string;
  github_url?: string;
  created_at?: string;
  isFavorite?: boolean;

  overview?: string;
  challenges?: string[];
  solutions?: string[];
  architecture?: string;
  systems?: string[];
  highlights?: string[];
  optimization?: string[];
  gallery?: string[];
  lessonsLearned?: string[];
  futureImprovements?: string[];
}

export interface SystemShowcase {
  id: string;
  title: string;
  iconName: string;
  description: string;
  technologies: string[];
  codeSnippet: string;
  features: string[];
}

export interface TimelineItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: 'Internship' | 'School Project' | 'Freelance' | 'Game Jam' | 'Personal';
  description: string;
  technologies: string[];
  achievements: string[];
}

export interface Skill {
  id: string;
  name: string;
  category?: string;
  icon?: string;
  level?: number;
  created_at?: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  category?: string;
  issue_date: string;
  expiry_date?: string;
  credential_id?: string;
  credential_url?: string;
  description?: string;
  certificate_image: string;
  issuer_logo?: string;
  skills?: string[];
  featured?: boolean;
  display_order?: number;
  created_at?: string;
  // Legacy compatibility
  date?: string;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at?: string;
}
