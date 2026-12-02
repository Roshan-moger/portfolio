/* =====================================================================
   EVERYTHING ON THE SITE IS EDITED HERE: name, role, text, projects,
   email and links. The components only read from this object.
   ===================================================================== */

export interface Project {
  title: string;
  tags: string[];
  text: string;
  video?: string; // looping preview
  poster?: string; // still shown before the video loads
  demo?: string;
  code?: string;
}

const media = (name: string) => ({ video: `/videos/${name}.mp4`, poster: `/videos/${name}.webp` });

const projects: Project[] = [
  {
    title: "Real-Time Expense Tracker",
    tags: ["MERN", "TypeScript", "Redux", "JWT"],
    text: "Income and expense management with email integration that captures expenses from transaction emails.",
    ...media("expense"),
    demo: "https://spendvault.netlify.app/",
    code: "https://github.com/Roshan-moger/track-expense",
  },
  {
    title: "E-Commerce Application",
    tags: ["Spring Boot", "MySQL", "React", "Razorpay"],
    text: "Catalog, cart, checkout and admin dashboard, secured with Spring Security, JWT and role-based access.",
  },
  {
    title: "Event Management Platform",
    tags: ["React", "PWA", "QR Scanning", "Maps"],
    text: "Create, book and manage events with role-based access, seat booking and real-time updates.",
    ...media("events"),
    demo: "https://spotfront.app.codevicesolution.in/",
    code: "https://github.com/Roshan-moger/booking-event",
  },
  {
    title: "Renting Car Application",
    tags: ["React", "Tailwind CSS"],
    text: "Browse vehicles, check availability and rent by the day or week.",
    ...media("cars"),
    demo: "https://roshan-car-rent-app.netlify.app/",
    code: "https://github.com/Roshan-moger/Car-rent",
  },
  {
    title: "Freelancer Portfolio Website",
    tags: ["HTML", "CSS", "JavaScript"],
    text: "A responsive, reusable portfolio layout for freelancers.",
    ...media("folio"),
    demo: "https://harishmoger.netlify.app/",
    code: "https://github.com/Roshan-moger/Harish",
  },
  {
    title: "Quiz App",
    tags: ["React", "Tailwind CSS", "Axios"],
    text: "Topic-wise quizzes in Python, Java and Aptitude with score tracking.",
    ...media("quiz"),
    demo: "https://quiz-app-seven-phi-63.vercel.app",
    code: "https://github.com/Roshan-moger/Quiz-App",
  },
];

export const config = {
  name: "Roshan Moger",
  initials: "RM",
  role: "Software Engineer",
  email: "roshanmoger502@gmail.com",
  phone: "+91-8970035508",
  location: "Mysore, India",
  resume: "/Roshan_Moger_Software_Engineer.pdf",
  contactEndpoint: "https://email-sending-zeta.vercel.app/api/contact",
  socials: [
    { label: "GitHub", href: "https://github.com/Roshan-moger" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/roshan-moger-197700198/" },
  ],

  hero: {
    // "<lineOne> <lineTwo> <accent>"
    lineOne: "Solid backends.",
    lineTwo: "Smooth",
    accent: "frontends.",
    subtitle:
      "I build enterprise web applications and assessment platforms with C#, ASP.NET Core, Java, Spring Boot, React and TypeScript.",
  },

  stats: [
    { value: 3, suffix: "+", label: "Years experience" },
    { value: projects.length, suffix: "", label: "Featured projects" },
    { value: 3, suffix: "", label: "Core stacks · .NET, Java, MERN" },
    { value: 2, suffix: "", label: "AI features in production" },
  ],

  about: {
    text: "Good software is more than working code. I take features from the first requirement to production, keeping them secure, fast and",
    highlight: "ready for real users.",
  },

  // "skills" are logo names from components/cinema/logos.ts; "tags" are plain text
  services: [
    { title: "Backend & APIs", icon: "server", text: "REST APIs and services built for enterprise assessment platforms, including QTI 1.2 / 2.1 XML export.", skills: ["csharp", "dotnet", "java", "spring", "springsecurity", "hibernate", "node", "express"], tags: ["ASP.NET Core", "Web API (MVC)", "Spring Data JPA", "Web Services", "XML"] },
    { title: "AI Engineering", icon: "ai", text: "A RAG item-generation engine and a .NET MCP server that opens the platform to AI automation.", skills: ["rag", "mcp", "llm", "embeddings", "gemini", "aws"], tags: ["Prompt Engineering", "AWS Bedrock"] },
    { title: "Frontend", icon: "screen", text: "Reusable components, custom hooks and higher-order components.", skills: ["react", "typescript", "javascript", "redux", "tailwind", "router", "html", "css", "bootstrap"], tags: [] },
    { title: "Databases", icon: "data", text: "Relational and document data, with Redis caching to cut database load.", skills: ["sql", "mysql", "postgres", "mongodb", "redis"], tags: [] },
    { title: "Security", icon: "shield", text: "Protected from API to UI.", skills: ["jwt", "rbac", "refresh", "routes"], tags: [] },
    { title: "Cloud & DevOps", icon: "cloud", text: "Dockerized services on Kubernetes and AWS with automated CI/CD builds.", skills: ["aws", "docker", "kubernetes", "actions", "git"], tags: ["EC2", "S3", "Lambda", "CloudWatch"] },
  ],

  projects,

  reel: {
    // change ?v= after replacing the images so browsers load the new ones
    framePath: (n: number) => `/frames${window.innerWidth < 768 ? "-sm" : ""}/frame_${String(n).padStart(4, "0")}.webp?v=5`,
    // high-resolution photo that replaces the video once the camera reaches the front
    still: "/still.webp?v=1",
    frameCount: 150,
    // text on the video. "from" and "to" are points of the scroll, 0 to 1
    scenes: [
      {
        from: 0.04, to: 0.28,
        label: "Backend engineering",
        lineOne: "APIs that",
        lineTwo: "carry the load.",
        text: "REST services for enterprise assessment platforms.",
        code: {
          file: "ItemController.cs",
          lines: ['[HttpGet("{id}")]', "public async Task<IActionResult>", "    GetItem(int id)", "{", "    var item = await _cache", "        .GetOrLoadAsync(id);", "    return Ok(item);", "}"],
        },
        list: { title: "What I build", items: ["REST APIs with ASP.NET Core", "Services with Spring Boot", "QTI 1.2 / 2.1 XML export", "Redis caching"] },
        logos: ["csharp", "dotnet", "java", "spring", "redis", "mysql"],
      },
      {
        from: 0.31, to: 0.51,
        label: "AI engineering",
        lineOne: "AI features,",
        lineTwo: "in production.",
        text: "A RAG item generator and a .NET MCP server.",
        code: {
          file: "generate-items",
          lines: ["async function generate(topic) {", "  const context = await", "    vectors.search(topic);", "  return llm.createItems(", "    topic, context", "  );", "}"],
        },
        list: { title: "RAG pipeline", items: ["Textbook content", "Vector embeddings", "Retrieval", "LLM generation", "Assessment items"] },
        logos: ["rag", "mcp", "gemini", "aws", "dotnet"],
      },
      {
        from: 0.54, to: 0.75,
        label: "Frontend & delivery",
        lineOne: "Interfaces that",
        lineTwo: "feel smooth.",
        text: "Reusable React components, shipped through CI/CD.",
        code: {
          file: "useAuth.ts",
          lines: ["export function useAuth() {", "  const user = useAppSelector(", "    selectUser", "  );", "  const can = (role: Role) =>", "    user?.roles.includes(role);", "  return { user, can };", "}"],
        },
        list: { title: "Ship it", items: ["Custom hooks and HOCs", "JWT and role-based access", "Docker and Kubernetes", "GitHub Actions on AWS"] },
        logos: ["react", "typescript", "redux", "tailwind", "docker", "kubernetes", "actions"],
      },
    ],
    // last scene, when the camera reaches the front
    finale: {
      from: 0.8,
      label: "Behind every feature",
      lineOne: "One engineer.",
      lineTwo: "Every layer.",
      text: "3+ years across backend, frontend, AI and cloud.",
      logos: ["dotnet", "spring", "react", "mongodb", "postgres", "aws"],
    },
  },

  process: [
    { title: "Understand", text: "Requirement analysis and a clear scope before writing code." },
    { title: "Design", text: "API, data model and component structure planned together." },
    { title: "Build", text: "Features delivered end to end in Agile / Scrum sprints." },
    { title: "Review & secure", text: "Code reviews, API testing with Postman, authentication and access control." },
    { title: "Ship", text: "Containerized builds deployed through CI/CD to the cloud." },
  ],

  experience: [
    {
      role: "Associate Software Engineer",
      company: "ExcelSoft Technologies",
      place: "Mysore",
      period: "May 2024 – Present",
      current: true,
      summary: "I build enterprise e-assessment platforms, including the Saras Standard Platform. I take features from start to finish, writing ASP.NET Core and C# REST APIs on the backend and React.js with TypeScript on the front end.",
      highlights: [
        { icon: "ai", title: "AI item generation with RAG", text: "I independently built a feature that stores textbook content as vector embeddings and uses an LLM to generate assessment items from it, with rewrite and regeneration. It reduced manual authoring effort and improved content quality." },
        { icon: "mcp", title: "A .NET MCP server", text: "I designed and built a Model Context Protocol server, hosted over HTTP, that exposes item-bank create and get workflows. AI systems can now create items without manual work in the interface." },
        { icon: "platform", title: "Assessment workflows, end to end", text: "Delivered features for assessment creation, scheduling, secure test delivery, reporting and answer sheets." },
        { icon: "xml", title: "Question export to open standards", text: "Built C# XML services for QTI 1.2 and 2.1, so questions can move to other assessment systems in a standard format." },
        { icon: "speed", title: "Faster high-traffic modules", text: "Added Redis caching to busy assessment modules, which reduced database queries and load." },
        { icon: "security", title: "Secure access", text: "Implemented JWT authentication with refresh tokens, session persistence and protected routes, and role-based access control across the API and the interface." },
        { icon: "ui", title: "Reusable frontend building blocks", text: "Created reusable React components, custom hooks and higher-order components that sped up delivery and reduced duplicate code." },
        { icon: "cloud", title: "Cloud delivery", text: "Ran Dockerized services on Kubernetes and AWS (EC2, S3, Lambda, CloudWatch) with automated GitHub Actions builds." },
      ],
      tech: ["C#", "ASP.NET Core", "React.js", "TypeScript", "Redis", "AWS", "Docker", "Kubernetes", "GitHub Actions"],
    },
    {
      role: "Java Full-Stack Developer Intern",
      company: "Kodnest Technologies Pvt. Ltd.",
      place: "Internship",
      period: "Aug 2023 – Apr 2024",
      current: false,
      summary: "A 9-month hands-on internship where I built and shipped web applications as part of a team, following a company-style workflow.",
      highlights: [
        { icon: "platform", title: "Full-stack web applications", text: "Built and shipped applications with Java, Spring Boot, SQL and front-end technologies." },
        { icon: "done", title: "REST APIs", text: "Developed REST APIs with Spring Boot and tested them with Postman." },
        { icon: "security", title: "Real-world development practices", text: "Practised requirement analysis, version control with Git, code reviews and Agile delivery." },
      ],
      tech: ["Java", "Spring Boot", "SQL", "Git", "Postman"],
    },
  ],

  education: {
    degree: "B.E. Electrical & Electronics Engineering",
    school: "NIE Institute of Technology, Mysore",
    period: "2019 – 2023",
  },

  contact: {
    lineOne: "Got a role in mind?",
    lineTwo: "Let's build it.",
    text: "Open to onsite roles. Send me a message and I will get back to you.",
  },
};
