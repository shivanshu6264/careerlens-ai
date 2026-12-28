export const sampleJobText = "Junior AI Engineer\nRequired: Python, FastAPI, SQL, LangChain, retrieval-augmented generation (RAG), Git, and Docker.\nPreferred: AWS, Redis, and vector databases.\nResponsibilities: Build retrieval pipelines, maintain APIs, test and document features. Collaborate with the product team. 0–1 years of experience.";
export const sampleJob = {
  job_title: "Junior AI Engineer", required_skills: ["Python", "FastAPI", "SQL", "LangChain", "Retrieval-Augmented Generation", "Git", "Docker"], preferred_skills: ["AWS", "Redis", "Vector Databases"],
  technical_skills: ["Python", "FastAPI", "SQL", "LangChain", "Retrieval-Augmented Generation", "Git", "Docker", "AWS", "Redis", "Vector Databases"], soft_skills: ["Collaboration"], experience_requirement: "0–1 years",
  main_responsibilities: ["Build retrieval pipelines", "Maintain backend APIs", "Test and document features", "Collaborate with the product team"], important_keywords: ["GenAI", "RAG", "API development"]
};
export const sampleResume = {
  candidate_name: "Alex Morgan", programming_languages: ["Python", "SQL"], frameworks_and_libraries: ["FastAPI", "LangChain", "FAISS"], generative_ai_skills: ["RAG", "Prompt Engineering"], databases_and_tools: ["Git", "PostgreSQL"], soft_skills: ["Teamwork"],
  projects: ["Knowledge assistant — built a RAG pipeline using FAISS and FastAPI; added 24 tests.", "API dashboard — built and documented REST endpoints using Python and PostgreSQL."],
  education: ["B.Tech Computer Science"], certifications: [], coding_achievements: []
};
export const sampleMatch = {
  match_score: 70, required_skill_match: 86, preferred_skill_match: 33,
  matched_skills: ["fastapi", "git", "langchain", "python", "retrieval-augmented generation", "sql", "vector databases"],
  missing_skills: ["aws", "docker", "redis"], missing_required_skills:["docker"], missing_preferred_skills:["aws","redis"], evidence_matched_skills: ["vector databases"],
  recommendations: { message:"Sample learning guidance.", recommendations:[
    {skill:"docker",why_it_matters:"Package FastAPI services with reproducible dependencies.",what_to_learn:["Images and containers","Dockerfile","Volumes and environment variables"],practice_task:"Containerize a FastAPI service and expose a health endpoint."},
    {skill:"aws",why_it_matters:"Deploy and monitor backend applications in the cloud.",what_to_learn:["IAM basics","EC2 and networking","CloudWatch"],practice_task:"Design a small cloud deployment and document the architecture."},
    {skill:"redis",why_it_matters:"Improve latency for repeated requests with caching.",what_to_learn:["Key-value commands","Expiry and TTL","Cache invalidation"],practice_task:"Cache a sample response with an expiry time."}
  ]}
};
export const sampleReadiness = { score:100, checks:[
  {title:"Technical skills",weight:30,passed:true,suggestion:"List technical skills you actually use."},{title:"Project evidence",weight:30,passed:true,suggestion:"Include a project and your contribution."},{title:"Education",weight:15,passed:true,suggestion:"Include your education and graduation year."},{title:"Measurable impact",weight:25,passed:true,suggestion:"Describe a measured result."}
], disclaimer:"A transparent resume-content checklist, not a commercial ATS score or hiring prediction. Formatting and factual accuracy require manual review."};
export const sampleInterview = {questions:[
  {category:"Technical",question:"How would you design a FastAPI endpoint for document search?",answer_guidance:"Describe request validation, retrieval, response models, error handling, and tests."},
  {category:"Technical",question:"Explain retrieval-augmented generation and why it is useful.",answer_guidance:"Describe chunking, embeddings, nearest-neighbor retrieval, context injection, and limitations."},
  {category:"Project",question:"Walk me through your knowledge assistant project.",answer_guidance:"Explain your own contribution, design choices, tests and one challenge. Use only verifiable results."},
  {category:"Skill gap",question:"How would you package this API using Docker?",answer_guidance:"If you have not used Docker, state that honestly; describe a Dockerfile, dependencies, ports, environment variables and a practice plan."},
  {category:"Behavioral",question:"Tell me about a time you debugged a difficult problem.",answer_guidance:"Use the STAR method and describe an actual problem, symptoms, diagnosis and result."},
  {category:"Technical",question:"What is the difference between a relational database and a vector index?",answer_guidance:"Discuss exact queries versus similarity search and when each is appropriate."}
]};
