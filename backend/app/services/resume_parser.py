import re
from typing import List
from PyPDF2 import PdfReader


# Comprehensive skills list for extraction
KNOWN_SKILLS = [
    "python", "javascript", "typescript", "java", "c++", "c#", "go", "rust", "ruby",
    "php", "swift", "kotlin", "scala", "r", "matlab", "perl", "shell", "bash",
    "html", "css", "sass", "less", "tailwind", "bootstrap",
    "react", "angular", "vue", "svelte", "next.js", "nuxt", "gatsby",
    "node.js", "express", "fastapi", "django", "flask", "spring", "rails",
    "asp.net", "laravel", "nestjs",
    "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "cassandra",
    "sqlite", "oracle", "mssql", "dynamodb", "firebase",
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible",
    "jenkins", "github actions", "gitlab ci", "circleci",
    "git", "linux", "nginx", "apache",
    "rest", "graphql", "grpc", "websocket",
    "machine learning", "deep learning", "nlp", "computer vision",
    "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy", "spark",
    "sql", "nosql", "orm", "sqlalchemy", "prisma", "sequelize",
    "celery", "rabbitmq", "kafka", "airflow",
    "jwt", "oauth", "saml", "ldap",
    "agile", "scrum", "kanban", "jira", "confluence",
    "figma", "sketch", "adobe xd",
    "ci/cd", "devops", "microservices", "serverless",
    "data engineering", "data science", "data analysis",
    "power bi", "tableau", "excel",
    "communication", "leadership", "teamwork", "problem solving",
]


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text content from a PDF file."""
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text.strip()
    except Exception as e:
        return ""


def extract_skills(text: str) -> List[str]:
    """Extract known skills from text using keyword matching."""
    text_lower = text.lower()
    found_skills = []

    for skill in KNOWN_SKILLS:
        # Use word boundary matching for short skills
        if len(skill) <= 3:
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.append(skill)
        else:
            if skill in text_lower:
                found_skills.append(skill)

    return list(set(found_skills))


def parse_resume(file_path: str) -> dict:
    """Parse a resume file and extract text and skills."""
    text = extract_text_from_pdf(file_path)
    skills = extract_skills(text)
    return {
        "text": text,
        "skills": skills,
    }
