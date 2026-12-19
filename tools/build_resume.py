from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate


output = Path(__file__).resolve().parents[1] / "resume-preview.pdf"
fonts = Path("C:/Windows/Fonts")
pdfmetrics.registerFont(TTFont("Arial", fonts / "arial.ttf"))
pdfmetrics.registerFont(TTFont("Arial-Bold", fonts / "arialbd.ttf"))
pdfmetrics.registerFontFamily("Arial", normal="Arial", bold="Arial-Bold")

body = ParagraphStyle(
    "Body", fontName="Arial", fontSize=10, leading=11.3,
    textColor=colors.HexColor("#202124"), spaceAfter=0,
)
name = ParagraphStyle("Name", parent=body, fontName="Arial-Bold", fontSize=23, leading=25, spaceAfter=3)
headline = ParagraphStyle("Headline", parent=body, fontName="Arial-Bold", fontSize=11.2, leading=14, spaceAfter=3)
contact = ParagraphStyle("Contact", parent=body, fontSize=9.7, leading=12.4)
section = ParagraphStyle(
    "Section", parent=body, fontName="Arial-Bold", fontSize=11, leading=13.25,
    spaceBefore=7, spaceAfter=3, keepWithNext=True,
)
role = ParagraphStyle("Role", parent=body, spaceBefore=4.5, spaceAfter=1.5, keepWithNext=True)
bullet = ParagraphStyle(
    "Bullet", parent=body, leftIndent=10.5, bulletIndent=1, bulletFontName="Arial",
    bulletFontSize=8, spaceAfter=1.4,
)


def link(label, url):
    return f'<a href="{escape(url)}" color="#24455D"><u>{escape(label)}</u></a>'


def paragraph(text, style=body):
    return Paragraph(escape(text), style)


def role_block(title, company, location, dates, accomplishments):
    heading = escape(f"{title} | {company}")
    metadata = escape(f"{location} | {dates}")
    items = [
        Paragraph(f'<b>{heading}</b> | <font size="9.25">{metadata}</font>', role),
    ]
    for text, reference in accomplishments:
        copy = escape(text)
        if reference:
            copy += " " + link(*reference)
        items.append(Paragraph(copy, bullet, bulletText="•"))
    return KeepTogether(items)


content = [
    paragraph("Erik P. Williams", name),
    paragraph("Full-Stack & Backend Software Engineer", headline),
    Paragraph(
        "Huntington Park, CA | (323) 559-1224 | "
        + link("ewilliamsIII@pm.me", "mailto:ewilliamsIII@pm.me"),
        contact,
    ),
    Paragraph(
        " | ".join([
            link("github.com/EPW80", "https://github.com/EPW80"),
            link("linkedin.com/in/erikparrawilliams", "https://linkedin.com/in/erikparrawilliams"),
            link("erikwilliams.dev", "https://erikwilliams.dev/"),
        ]),
        contact,
    ),
    paragraph("SUMMARY", section),
    paragraph(
        "Full-stack engineer with a B.S. in Computer Science and experience building web applications, backend services, "
        "and AI integrations with React, Next.js, TypeScript, Python, and Go. Previously led WooCommerce development "
        "and built a Go payout service backed by 299 automated tests. Experienced in database design and production "
        "deployment on AWS with Docker and CI/CD."
    ),
    paragraph("TECHNICAL SKILLS", section),
]

skills = [
    ("Languages", "Python, Go, TypeScript, JavaScript, PHP, SQL, HTML, CSS"),
    ("Frontend & CMS", "React, Next.js, Tailwind CSS, WordPress, WooCommerce, Payload CMS"),
    ("Backend", "FastAPI, Django, Node.js, Express, REST APIs, WebSockets, GraphQL"),
    ("Cloud & DevOps", "AWS Lambda, API Gateway, DynamoDB, S3, Step Functions, Bedrock, Docker, Terraform, Git, GitHub Actions, CI/CD"),
    ("Databases", "PostgreSQL, MySQL, DynamoDB, Redis, MongoDB"),
    ("Testing & AI", "pytest, Jest, Vitest, Go testing, security testing, Anthropic Claude API, AWS Bedrock, ElevenLabs API"),
]
for label, value in skills:
    content.append(Paragraph(f"<b>{escape(label)}</b> | {escape(value)}", body))

content.extend([
    paragraph("WORK EXPERIENCE", section),
    role_block("AI Systems Consultant", "House of Helix LLC", "Los Angeles, CA", "Aug 2025 - Dec 2026", [
        ("Built LLM-powered tools and API, database, and CRM integrations that automated lead management, communications, and reporting. Managed deployment, testing, and documentation.", None),
        ("Contributed to a shared backend that gave authorized AI assistants access to documents and operational records, with human approval for sensitive actions.", ("Cogni-Vault", "https://erikwilliams.dev/projects/cogni-vault/")),
        ("Created a WordPress plugin that lets customers look up a product batch and find its verification record and certificate of analysis.", ("Helix Verify", "https://erikwilliams.dev/projects/helix-verify/")),
        ("Developed a server-rendered Next.js wholesale storefront for Smoke Show Labs with server-side volume discounts. Used Zod validation and typed fixtures to support frontend development, and added CI checks, staging health checks, and a rollback workflow.", None),
    ]),
    role_block("Full-Stack Developer", "Advanced Sequence", "Los Angeles, CA", "Aug 2025 - Dec 2026", [
        ("Led WooCommerce storefront development using WordPress, PHP, and JavaScript. Managed theme changes, checkout fixes, caching, SEO, and structured data. Tested product pages, mobile navigation, and checkout together before release.", ("Advanced Sequence Website", "https://erikwilliams.dev/projects/advanced-sequence/")),
        ("Built a Go affiliate attribution and payout service backed by 299 automated tests, with a paginated API client, commission ledger, payout reversals, Postmark email, and a durable nightly payout queue.", None),
        ("Integrated affiliate tracking, AI support chat, and email marketing. Documented how caching and redirects affected data flow.", None),
        ("Improved Core Web Vitals by rewriting theme JavaScript and CSS. Built a WordPress must-use plugin for QR redirects and server-side scan counting.", None),
    ]),
    role_block("Independent Software Engineer", "Self-Employed", "Los Angeles, CA", "Sep 2022 - Present", [
        ("Built and deployed a real-time chat analytics platform on AWS with Docker. Used Go WebSockets, DynamoDB, React, and TypeScript to track message volume, active users, and response times.", None),
        ("Added ElevenLabs voice alerts for unusual traffic, with audio caching and a text fallback when the monthly budget was reached.", None),
        ("Built AgentFlow, a Dockerized Python and FastAPI service that runs multistep workflows through the Claude and AWS Bedrock APIs, backed by 69 automated tests.", None),
        ("Developing SugarMenu, a Next.js and React editorial site with a typed content repository, per-route metadata, a health endpoint, and production-build smoke tests for every route.", None),
    ]),
    role_block("Full-Stack Development Intern", "Cabana Joes Hospitality Products", "South Gate, CA", "Apr 2022 - Aug 2024", [
        ("Built an e-commerce platform with 20+ reusable React components and full test coverage. Improved database query performance through indexing and caching.", None),
    ]),
    paragraph("EDUCATION", section),
    Paragraph("<b>B.S. in Computer Science</b> | California State University, Fullerton | Jan 2026", body),
    Paragraph("<b>Full-Stack Web Development Certificate</b> | UCLA Extension", body),
    Paragraph("<b>Spoken Languages</b> | Spanish", body),
])

doc = SimpleDocTemplate(
    str(output), pagesize=letter, leftMargin=36, rightMargin=36, topMargin=30, bottomMargin=30,
    author="Erik P. Williams", title="Erik P. Williams - Software Engineer Resume", lang="en-US",
)
doc.build(content)
