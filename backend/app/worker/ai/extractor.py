import spacy
from spacy.matcher import Matcher
import re

class ResumeExtractor:
    def __init__(self):
        # Use small model for speed
        try:
            self.nlp = spacy.load("en_core_web_sm")
        except:
            # Fallback if not downloaded in some environments
            self.nlp = spacy.load("en_core_web_md")
        self.matcher = Matcher(self.nlp.vocab)

    def extract_info(self, text: str):
        # Clean text
        text = self._clean_text(text)
        
        # Limit text for expensive NLP operations
        head_text = text[:1500]
        # Only enable what we need for NER
        doc = self.nlp(head_text, disable=["lemmatizer", "attribute_ruler"])
        
        email = self._extract_email(text)
        phone = self._extract_phone(text)
        name = self._extract_name(doc)
        
        # Faster skills extraction
        skills = self._extract_skills(text)
        education = self._extract_education(text)
        
        # Simple ATS score placeholder logic
        ats_score = min(40 + (len(skills) * 3), 95) if skills else 0
        
        tips = self._generate_tips(skills, education, email, phone)
        
        return {
            "name": name,
            "email": email,
            "phone": phone,
            "skills": skills,
            "education": education,
            "ats_score": ats_score,
            "tips": tips
        }

    def _clean_text(self, text: str):
        # Remove multiple newlines and extra spaces
        text = re.sub(r'\s+', ' ', text)
        return text.strip()

    def _generate_tips(self, skills, education, email, phone):
        tips = []
        if not email:
            tips.append("Missing email address. Ensure your contact information is clearly visible.")
        if not phone:
            tips.append("Missing phone number. Recruiters need a way to contact you directly.")
        if len(skills) < 8:
            tips.append("Few skills identified. Add more relevant technical keywords to beat the ATS.")
        if not education:
            tips.append("Education section not clearly identified. Use clear headings.")
        
        if len(skills) >= 12:
            tips.append("Strong skill set detected. Make sure these are matched to the job description.")
        
        tips.append("Use standard fonts and avoid complex formatting like tables or columns.")
        return tips[:5]

    def _extract_education(self, text: str):
        education_keywords = ["Bachelor", "Master", "PhD", "Degree", "University", "College", "B.S.", "M.S.", "MBA"]
        education = []
        # Look for sentences containing keywords
        for sentence in re.split(r'[.!?\n]', text):
            if any(key.lower() in sentence.lower() for key in education_keywords):
                clean_sent = sentence.strip()
                if 10 < len(clean_sent) < 100:
                    education.append(clean_sent)
        return list(set(education))[:3]

    def _extract_email(self, text: str):
        email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
        match = re.search(email_pattern, text)
        return match.group(0) if match else None

    def _extract_phone(self, text: str):
        phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
        match = re.search(phone_pattern, text)
        return match.group(0) if match else None

    def _extract_name(self, doc):
        for ent in doc.ents:
            if ent.label_ == "PERSON":
                # Ensure it's not a common noise word
                if len(ent.text.split()) >= 2:
                    return ent.text
        return None

    def _extract_skills(self, text: str):
        # A set of common tech skills to look for specifically (faster than full POS tagging on large text)
        common_skills = [
            "Python", "JavaScript", "React", "Node", "SQL", "AWS", "Docker", "Kubernetes", "Java", 
            "C++", "C#", "Go", "TypeScript", "Angular", "Vue", "Machine Learning", "AI", "DevOps",
            "Project Management", "Agile", "Scrum", "Communication", "Leadership", "Sales", "Marketing",
            "Data Analysis", "Cloud", "Azure", "GCP", "Linux", "Git", "HTML", "CSS", "PHP", "Ruby"
        ]
        
        found_skills = []
        text_lower = text.lower()
        for skill in common_skills:
            if re.search(r'\b' + re.escape(skill.lower()) + r'\b', text_lower):
                found_skills.append(skill)
        
        # If we didn't find enough, use a lightweight spacy pass on a portion of the text
        if len(found_skills) < 10:
            doc = self.nlp(text[:3000], disable=["ner", "parser", "lemmatizer"])
            for token in doc:
                if token.pos_ in ["PROPN"] and not token.is_stop and len(token.text) > 2:
                    if token.text not in found_skills:
                        found_skills.append(token.text)
        
        return list(set(found_skills))[:25]

    def extract_keywords(self, text: str):
        # Used for job descriptions
        doc = self.nlp(text[:2000], disable=["ner", "parser"])
        keywords = []
        for token in doc:
            if token.pos_ in ["PROPN", "NOUN"] and not token.is_stop and len(token.text) > 2:
                keywords.append(token.text)
        return list(set(keywords))[:30]

extractor = ResumeExtractor()
