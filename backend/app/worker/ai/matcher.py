from sentence_transformers import SentenceTransformer, util
import numpy as np

class ResumeMatcher:
    def __init__(self):
        # Using a small, fast model for the prototype
        self.model = SentenceTransformer('all-MiniLM-L6-v2')

    def calculate_similarity(self, resume_text: str, job_text: str):
        # Compute embeddings
        embeddings1 = self.model.encode(resume_text, convert_to_tensor=True)
        embeddings2 = self.model.encode(job_text, convert_to_tensor=True)

        # Compute cosine-similarity
        cosine_scores = util.cos_sim(embeddings1, embeddings2)
        return float(cosine_scores[0][0])

    def analyze_ats(self, resume_data: dict, job_keywords: list):
        resume_skills = set([s.lower() for s in resume_data.get("skills", [])])
        job_skills = set([s.lower() for s in job_keywords])
        
        if not job_skills:
            return 100.0, [], ["No keywords found in job description to compare."]

        matched_skills = resume_skills.intersection(job_skills)
        missing_skills = list(job_skills - resume_skills)
        
        # Scoring logic: 70% skill match, 30% heuristic (placeholder)
        skill_score = (len(matched_skills) / len(job_skills)) * 100 if job_skills else 0
        ats_score = skill_score * 0.7 + 25 # Adding a base score for formatting
        
        suggestions = []
        if len(missing_skills) > 0:
            suggestions.append(f"Consider adding these skills: {', '.join(missing_skills[:5])}")
        if len(resume_skills) < 10:
            suggestions.append("Your resume seems light on skills. Try adding more relevant technical terms.")
            
        return min(ats_score, 100.0), missing_skills, suggestions

matcher = ResumeMatcher()
