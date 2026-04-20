from typing import List, Dict
from app.services.resume_parser import parse_resume, extract_skills

# Lazy-load the model to avoid slow imports at startup
_model = None


def _get_model():
    """Lazy-load the sentence transformer model."""
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception:
            _model = None
    return _model


def compute_similarity(text1: str, text2: str) -> float:
    """Compute cosine similarity between two texts using sentence-transformers."""
    model = _get_model()
    if model is None or not text1.strip() or not text2.strip():
        return 0.0

    try:
        from sentence_transformers import util
        embeddings = model.encode([text1, text2], convert_to_tensor=True)
        similarity = util.cos_sim(embeddings[0], embeddings[1]).item()
        # Clamp to [0, 1] and convert to percentage
        return round(max(0.0, min(1.0, similarity)) * 100, 2)
    except Exception:
        return 0.0


def find_matching_skills(resume_skills: List[str], required_skills_str: str) -> Dict:
    """Find matched and missing skills."""
    required = [s.strip().lower() for s in required_skills_str.split(",") if s.strip()]
    resume_lower = [s.lower() for s in resume_skills]

    matched = [skill for skill in required if skill in resume_lower]
    missing = [skill for skill in required if skill not in resume_lower]

    return {
        "matched": matched,
        "missing": missing,
    }


def analyze_resume(resume_path: str, job_description: str, required_skills: str) -> Dict:
    """
    Full AI analysis pipeline:
    1. Parse resume (extract text + skills)
    2. Compute semantic similarity between resume and job description
    3. Find matched/missing skills
    4. Generate composite match score
    """
    # Step 1: Parse resume
    resume_data = parse_resume(resume_path)
    resume_text = resume_data["text"]
    resume_skills = resume_data["skills"]

    if not resume_text:
        return {
            "match_score": 0.0,
            "matched_skills": [],
            "missing_skills": required_skills.split(","),
            "resume_skills": [],
        }

    # Step 2: Compute semantic similarity
    semantic_score = compute_similarity(resume_text, job_description)

    # Step 3: Skill matching
    skill_result = find_matching_skills(resume_skills, required_skills)
    total_required = len(skill_result["matched"]) + len(skill_result["missing"])
    skill_score = (
        (len(skill_result["matched"]) / total_required * 100)
        if total_required > 0
        else 0.0
    )

    # Step 4: Composite score (60% semantic, 40% skill match)
    composite_score = round(0.6 * semantic_score + 0.4 * skill_score, 2)

    return {
        "match_score": composite_score,
        "matched_skills": skill_result["matched"],
        "missing_skills": skill_result["missing"],
        "resume_skills": resume_skills,
        "semantic_score": semantic_score,
        "skill_score": skill_score,
    }
