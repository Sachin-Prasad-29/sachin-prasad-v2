import type { IconType } from 'react-icons'
import {
  SiApacheecharts, SiDocker, SiElasticsearch, SiElasticstack, SiExpress, SiFastapi,
  SiGithubactions, SiGo, SiGooglecloud, SiGrafana, SiHuggingface, SiJest, SiKubernetes,
  SiLangchain, SiMongodb, SiMysql, SiNestjs, SiNodedotjs, SiPinia, SiPostgresql, SiPython,
  SiQdrant, SiReact, SiRedis, SiRedux, SiSonarqubeserver, SiTailwindcss, SiTypescript,
  SiVite, SiVitest, SiVuedotjs,
} from 'react-icons/si'
import { FaAws } from 'react-icons/fa6'
import {
  LuBot, LuBrain, LuChartColumn, LuDatabase, LuFilePen, LuGrid3X3, LuListOrdered,
  LuSearch, LuTextCursorInput, LuWrench,
} from 'react-icons/lu'

export const RESUME_URL =
  'https://drive.google.com/file/d/1X8eDP6WypGFYY-e3rt8H5NHqOb2gxir_/view?usp=drive_link'
export const EMAIL = 'sachin.kprasad09@gmail.com'
export const PHONE = '+91-8085254144'
export const LINKEDIN = 'https://www.linkedin.com/in/sachin-prasad-11091516a/'
export const GITHUB = 'https://github.com/Sachin-Prasad-29'

export const NAV = [
  ['approach', 'Approach'],
  ['experience', 'Experience'],
  ['work', 'Highlights'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
] as const

export const ROTATING_WORDS = ['reliable', 'scalable', 'maintainable', 'observable', 'fault-tolerant', 'fast']

export const PILLARS: {
  id: 'reliable' | 'scalable' | 'maintainable'
  title: string
  tagline: string
  points: string[]
}[] = [
  {
    id: 'reliable',
    title: 'Reliable',
    tagline: 'It should keep working when parts of it break.',
    points: [
      'Design for failure: retries, fallbacks, health checks, failover',
      'Observe before guessing: Grafana, ELK and profiling',
      'Fixed an export-service memory leak, cutting its cost by 60%',
    ],
  },
  {
    id: 'scalable',
    title: 'Scalable',
    tagline: 'Ten times the traffic should not mean ten times the pain.',
    points: [
      'Search over 156M+ records (21 TB) with Elasticsearch',
      'MongoDB to Elasticsearch migration cut response time by 70%',
      'Redis caching and queues (SQS, Lambda) to absorb load',
    ],
  },
  {
    id: 'maintainable',
    title: 'Maintainable',
    tagline: 'The next engineer should be able to change it safely.',
    points: [
      'Typed, tested code: TypeScript, Jest, Vitest, SonarQube',
      'Migrated core apps to Vue 3 and set up parallel CI/CD builds',
      'Mentor 4 junior developers through reviews and pairing',
    ],
  },
]

export const STATS = [
  { value: '5+', label: 'years building production software' },
  { value: '156M+', label: 'records searched (21 TB)' },
  { value: '70%', label: 'faster responses after moving to Elasticsearch' },
  { value: '4', label: 'junior developers mentored' },
]

export const EXPERIENCE = [
  {
    title: 'Software Product Developer II',
    company: 'XLSCOUT • Chandigarh',
    date: 'Nov 2022 – Present',
    points: [
      ['TechScaper LLM', 'Built hybrid search RAG with a Cohere re-ranker over patent documents in Elasticsearch, evaluated with DeepEval.'],
      ['Drafting LLM', 'Built RAG over user-uploaded reference files with LangChain; Redis caching cut LLM cost by 20% and made cached queries 40% faster.'],
      ['Patent Search Engine', 'Optimized APIs and queries across 156M+ records (21 TB) with Elasticsearch, Vue and Node.js. Moving from MongoDB to Elasticsearch cut response time by 70%.'],
      ['Data Warehouse & Captions', 'Fixed a memory leak in the export service, cutting its cost by 60%, and built a YouTube caption search module.'],
      ['Ownership', 'Migrated core apps to Vue 3, set up parallel CI/CD builds and mentor 4 junior developers.'],
    ],
  },
  {
    title: 'Contract Senior Software Developer',
    company: 'myySports • Remote',
    date: 'Feb 2025 – Mar 2025',
    points: [
      ['', 'Managed the Node.js backend and led development of user retention features.'],
      ['', 'Built broadcast microservices for real-time statistics push notifications.'],
      ['', 'Implemented soft/hard account deletion and account recovery.'],
    ],
  },
  {
    title: 'Assistant System Engineer',
    company: 'Tata Consultancy Services • Bangalore',
    date: 'Oct 2021 – Nov 2022',
    points: [
      ['', 'Built responsive client-facing interfaces with React.'],
      ['', 'Engineered Node.js REST APIs that streamlined client reimbursements.'],
      ['', 'Kept a 90%+ customer satisfaction rating on the Help Desk.'],
    ],
  },
]

export const HIGHLIGHTS: { icon: IconType; title: string; text: string; tags: string[]; metric: [string, string] }[] = [
  {
    icon: LuSearch,
    title: 'Search at 21 TB scale',
    text: 'API and query optimization over 156M+ patent records, with a MongoDB to Elasticsearch migration that cut response time by 70%.',
    tags: ['Elasticsearch', 'Node.js', 'Vue 3'],
    metric: ['−70%', 'response time'],
  },
  {
    icon: LuBrain,
    title: 'RAG in production',
    text: 'Hybrid search and re-ranking for patent analysis and drafting, checked against a golden dataset for recall, precision and faithfulness.',
    tags: ['LangChain', 'Cohere', 'DeepEval'],
    metric: ['3', 'RAG metrics tracked'],
  },
  {
    icon: LuWrench,
    title: 'Cost and reliability',
    text: 'Redis caching that lowered LLM cost by 20%, and a memory leak fix that lowered export service cost by 60%.',
    tags: ['Redis', 'Profiling', 'Grafana'],
    metric: ['−60%', 'export service cost'],
  },
]

export const PROJECTS = [
  {
    icon: '🤖', title: 'DocMind AI Assistant', featured: true,
    description: 'RAG-based document assistant where admins upload company policies and employees query them in chat. Private uploads with access control, a tool-calling agent (Google search, SQL, RAG), human-in-the-loop guardrails, and hybrid search with re-ranking.',
    tech: ['LangChain', 'FastAPI', 'React', 'Qdrant', 'Postgres'],
    repo: `${GITHUB}/AI-Document-Assistant`,
  },
  {
    icon: '🧭', title: 'Intelligent LLM Router',
    description: 'Routes LLM requests to the most suitable model or handler using vector similarity.',
    tech: ['FastAPI', 'Chroma', 'LLM'],
    repo: `${GITHUB}/intelligent-llm-router`,
  },
  {
    icon: '🗄️', title: 'SQL Agent',
    description: 'LangChain agent that turns natural language questions into SQL and runs them safely against a database.',
    tech: ['LangChain', 'FastAPI', 'LLM'],
    repo: `${GITHUB}/sql-agent`,
  },
  {
    icon: '📅', title: 'Calendar and Events App',
    description: 'Full-stack calendar for creating and managing events, with authentication and persistent storage.',
    tech: ['Vue', 'Express', 'Node.js', 'MongoDB'],
    repo: `${GITHUB}/calendar-and-events-app`,
    demo: 'https://calendar-and-events.netlify.app/',
  },
  {
    icon: '🎯', title: 'Easy Do Server',
    description: 'Express and MongoDB backend for task and to-do management.',
    tech: ['Express', 'Node.js', 'MongoDB'],
    repo: `${GITHUB}/easy-do-server`,
  },
  {
    icon: '🍽️', title: 'Restaurant Website',
    description: 'Static restaurant website showing the menu and basic information.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    repo: `${GITHUB}/Restaurant-Website`,
  },
]

// [label, icon, brand colour]. No colour = follows the text colour (for black or white logos).
type Skill = [string, IconType, string?]

export const SKILLS: { title: string; items: Skill[] }[] = [
  {
    title: 'Frontend',
    items: [
      ['Vue.js 3', SiVuedotjs, '#4FC08D'], ['React', SiReact, '#149ECA'],
      ['TypeScript', SiTypescript, '#3178C6'], ['Pinia', SiPinia, '#E6B800'],
      ['Redux', SiRedux, '#8A5CD1'], ['Vite', SiVite, '#8B6CFF'],
      ['Tailwind CSS', SiTailwindcss, '#06B6D4'], ['ECharts', SiApacheecharts, '#E0525C'],
      ['AG Grid', LuGrid3X3], ['TinyMCE', LuTextCursorInput],
    ],
  },
  {
    title: 'Backend',
    items: [
      ['Node.js', SiNodedotjs, '#5FA04E'], ['Express', SiExpress],
      ['NestJS', SiNestjs, '#E0234E'], ['Python', SiPython, '#4B8BBE'],
      ['FastAPI', SiFastapi, '#009688'], ['Go', SiGo, '#00ADD8'],
      ['TypeScript', SiTypescript, '#3178C6'],
    ],
  },
  {
    title: 'GenAI',
    items: [
      ['LangChain', SiLangchain, '#2BA88F'], ['OpenAI', LuBot],
      ['Hybrid Search', LuSearch], ['Re-rankers (Cohere)', LuListOrdered],
      ['Hugging Face', SiHuggingface, '#E8A800'], ['DeepEval', LuChartColumn],
      ['Tool-Calling Agents', LuWrench], ['RAG Evaluation', LuFilePen],
    ],
  },
  {
    title: 'Data',
    items: [
      ['Elasticsearch', SiElasticsearch, '#00A9A5'], ['MongoDB', SiMongodb, '#47A248'],
      ['PostgreSQL', SiPostgresql, '#4F86C6'], ['MySQL', SiMysql, '#4479A1'],
      ['Redis', SiRedis, '#FF4438'], ['Qdrant', SiQdrant, '#DC244C'],
      ['Chroma', LuDatabase],
    ],
  },
  {
    title: 'Cloud & DevOps',
    items: [
      ['AWS (EC2, S3, SQS, Lambda)', FaAws, '#FF9900'],
      ['GCP (Cloud Run, Storage)', SiGooglecloud, '#4285F4'],
      ['Docker', SiDocker, '#2496ED'], ['Kubernetes', SiKubernetes, '#326CE5'],
      ['GitHub Actions', SiGithubactions, '#2088FF'],
    ],
  },
  {
    title: 'Testing & Observability',
    items: [
      ['Jest', SiJest, '#C21325'], ['Vitest', SiVitest, '#6E9F18'],
      ['SonarQube', SiSonarqubeserver, '#4E9BCD'], ['ELK Stack', SiElasticstack, '#00BFB3'],
      ['Grafana', SiGrafana, '#F46800'],
    ],
  },
]

export const EDUCATION = [
  {
    year: '2021', degree: 'B.Tech in Computer Science',
    org: 'Jawaharlal Nehru Technological University, Hyderabad',
    url: 'https://jntuh.ac.in/', period: 'August 2017 – September 2021',
  },
  {
    year: '2017', degree: '12th Standard (PCM)', org: 'St. Vincent Pallotti School, Korba',
    url: 'https://stvincentpallottikorba.com/', period: 'April 2016 – April 2017',
  },
  {
    year: '2015', degree: '10th Standard', org: 'St. Vincent Pallotti School, Korba',
    url: 'https://stvincentpallottikorba.com/', period: 'April 2014 – April 2015',
  },
]
