/* Technology logos used by the video overlay and the skills section. [icon, name, colour on dark] */
import { IconType } from "react-icons";
import { FaAws, FaJava } from "react-icons/fa6";
import {
  SiBootstrap, SiCss3, SiDocker, SiDotnet, SiExpress, SiGit, SiGithubactions, SiGooglegemini, SiHibernate,
  SiHtml5, SiJavascript, SiJsonwebtokens, SiKubernetes, SiMongodb, SiMysql, SiNodedotjs, SiPostgresql,
  SiReact, SiReactrouter, SiRedis, SiRedux, SiSpringboot, SiSpringsecurity, SiTailwindcss, SiTypescript,
} from "react-icons/si";
import { TbBrain, TbBrandCSharp, TbDatabase, TbPlugConnected, TbRefresh, TbShieldLock, TbSparkles, TbUsersGroup, TbVectorTriangle } from "react-icons/tb";

export const logos: Record<string, [IconType, string, string]> = {
  csharp: [TbBrandCSharp, "C#", "#a179dc"],
  dotnet: [SiDotnet, ".NET", "#8b7cf6"],
  java: [FaJava, "Java", "#f89820"],
  spring: [SiSpringboot, "Spring Boot", "#6db33f"],
  springsecurity: [SiSpringsecurity, "Spring Security", "#6db33f"],
  hibernate: [SiHibernate, "Hibernate", "#c9b88a"],
  node: [SiNodedotjs, "Node.js", "#6cc24a"],
  express: [SiExpress, "Express.js", "#e2e8f0"],
  react: [SiReact, "React", "#61dafb"],
  typescript: [SiTypescript, "TypeScript", "#4f9be8"],
  javascript: [SiJavascript, "JavaScript", "#f7df1e"],
  redux: [SiRedux, "Redux", "#a98ae0"],
  router: [SiReactrouter, "React Router", "#f87171"],
  html: [SiHtml5, "HTML5", "#f06529"],
  css: [SiCss3, "CSS3", "#4aa8ff"],
  tailwind: [SiTailwindcss, "Tailwind", "#38bdf8"],
  bootstrap: [SiBootstrap, "Bootstrap", "#a78bfa"],
  sql: [TbDatabase, "SQL", "#93c5fd"],
  redis: [SiRedis, "Redis", "#ff6358"],
  mysql: [SiMysql, "MySQL", "#5fb3d9"],
  postgres: [SiPostgresql, "PostgreSQL", "#7aa7e0"],
  mongodb: [SiMongodb, "MongoDB", "#47c25a"],
  aws: [FaAws, "AWS", "#ff9900"],
  docker: [SiDocker, "Docker", "#4aa8ff"],
  kubernetes: [SiKubernetes, "Kubernetes", "#6b9cff"],
  actions: [SiGithubactions, "GitHub Actions", "#60a5fa"],
  git: [SiGit, "Git", "#f4694b"],
  gemini: [SiGooglegemini, "Gemini", "#8ab4f8"],
  rag: [TbSparkles, "RAG", "#fbbf24"],
  mcp: [TbPlugConnected, "MCP", "#34d399"],
  llm: [TbBrain, "LLMs", "#f472b6"],
  embeddings: [TbVectorTriangle, "Embeddings", "#c084fc"],
  jwt: [SiJsonwebtokens, "JWT", "#fb7185"],
  rbac: [TbUsersGroup, "RBAC", "#34d399"],
  refresh: [TbRefresh, "Refresh tokens", "#38bdf8"],
  routes: [TbShieldLock, "Protected routes", "#fbbf24"],
};
