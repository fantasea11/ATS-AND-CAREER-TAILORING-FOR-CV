from pydantic import BaseModel, Field


class Contact(BaseModel):
    email: str = ""
    phone: str = ""
    age: str = ""
    location: str = ""
    website: str = ""


class ExperienceItem(BaseModel):
    role: str = ""
    company: str = ""
    period: str = ""
    bullets: list[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    name: str = ""
    stack: str = ""
    bullets: list[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    degree: str = ""
    institution: str = ""
    period: str = ""
    details: str = ""


class HonorItem(BaseModel):
    name: str = ""
    issuer: str = ""
    period: str = ""


class LanguageItem(BaseModel):
    language: str = ""
    level: str = ""


class SectionTitles(BaseModel):
    summary: str = "Professional Summary"
    skills: str = "Skills"
    experience: str = "Professional Experience"
    education: str = "Academic Record"
    honors: str = "Honors & Certifications"
    languages: str = "Languages"


class CVData(BaseModel):
    name: str = ""
    title: str = ""
    layout: str = "original"
    education_first: bool = False
    contact: Contact = Field(default_factory=Contact)
    summary: str = ""
    skills: list[str] = Field(default_factory=list)
    experience: list[ExperienceItem] = Field(default_factory=list)
    projects_section_title: str = "Strategic AI & Engineering Projects"
    projects: list[ProjectItem] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    honors: list[HonorItem] = Field(default_factory=list)
    languages: list[LanguageItem] = Field(default_factory=list)
    section_titles: SectionTitles = Field(default_factory=SectionTitles)
    ats_score: int = 85
    ats_tips: list[str] = Field(default_factory=list)
    missing_info_evaluation: list[str] = Field(default_factory=list)


class GenerateRequest(BaseModel):
    career_focus: str
    layout: str = "original"
    education_first: bool = False
    language: str = "English"
    tone: str = "Professional"
    extra_instructions: str = ""
    ats_keywords: bool = True
    ats_verbs: bool = True
    ats_quantify: bool = True
    ats_format: bool = True
    ats_skills_detail: bool = True
    ats_linkedin_style: bool = False
    ats_add_relevant_skills: bool = False
    ats_max_two_pages: bool = False
    contact_email: str = ""
    contact_phone: str = ""
    contact_age: str = ""
    contact_location: str = ""
    contact_website: str = ""


class GenerateResponse(BaseModel):
    cv: CVData
    extracted_preview: str = ""
