from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

from .schemas import CVData

TEMPLATES_DIR = Path(__file__).resolve().parent / "templates"
_env = Environment(
    loader=FileSystemLoader(TEMPLATES_DIR),
    autoescape=select_autoescape(["html"]),
)


def render_cv_html(cv: CVData) -> str:
    template_name = "harvard_cv.html" if cv.layout == "harvard" else "galuh_cv.html"
    template = _env.get_template(template_name)
    return template.render(cv=cv)
