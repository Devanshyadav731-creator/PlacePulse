# PlacePulse — Know before you go.

PlacePulse is a beginner-friendly web prototype exploring how people could
find practical, recent context about places before visiting them.

## The problem

Star ratings can summarize an overall impression, but they may not answer
practical questions people have before a visit—such as whether a place has
seating, drinking water, or accessible facilities. Details can also change
over time.

## The idea

PlacePulse presents place information alongside timestamped community-style
updates, helping visitors consider more than a single score. Visitors can
browse fictional example places, search and filter the listings, view sample
facility information, and try a simulated report submission.

## Prototype features

- Responsive homepage, Explore page, About page, and individual place pages.
- Search by place name and filter by category.
- Example facility availability and timestamped sample updates.
- Report form with required-field validation and success feedback.
- Demo submissions saved in the current browser and shown on the matching
  place page.
- Friendly not-found page and a `/health` endpoint.

## Technology

- Python 3.12
- FastAPI and Uvicorn
- Jinja2 templates
- HTML, CSS, and vanilla JavaScript

## Screenshots

Screenshots are not included yet. Add them here when ready:

- **Homepage:** Screenshot placeholder — add a homepage image.
- **Explore:** Screenshot placeholder — add an Explore page image.
- **Place details:** Screenshot placeholder — add a place details image.

## Run locally on Windows

Install Python 3.12, then run these commands from the project folder in
PowerShell. The first command uses the Python 3.12 installation path used for
this project; replace it if Python is installed elsewhere.

```powershell
& "C:\Program Files\Python312\python.exe" -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Open <http://127.0.0.1:8000/> in your browser. The main pages are:

| Page | URL |
| --- | --- |
| Home | <http://127.0.0.1:8000/> |
| Explore | <http://127.0.0.1:8000/explore> |
| About | <http://127.0.0.1:8000/about> |
| Health check | <http://127.0.0.1:8000/health> |

Place details are available at `/places/<slug>` from the Explore cards.

## Project structure

```text
PlacePulse/
├── app/
│   ├── static/
│   │   ├── css/
│   │   │   ├── about.css
│   │   │   ├── explore.css
│   │   │   ├── place-detail.css
│   │   │   └── styles.css
│   │   └── js/
│   │       ├── explore.js
│   │       ├── main.js
│   │       └── place-detail.js
│   ├── templates/
│   │   ├── partials/
│   │   │   ├── facility_icon.html
│   │   │   ├── place_illustration.html
│   │   │   ├── site_footer.html
│   │   │   └── site_header.html
│   │   ├── about.html
│   │   ├── explore.html
│   │   ├── index.html
│   │   ├── not_found.html
│   │   └── place_detail.html
│   ├── demo_data.py
│   ├── __init__.py
│   └── main.py
├── .env.example
├── .gitignore
├── README.md
└── requirements.txt
```

## Prototype limitations

- All place listings and facility details are fictional demonstration data.
- Community updates are simulated examples, not real or verified reports.
- Submitted reports are stored in browser `localStorage` only. They are not
  sent to a server or shared with other visitors.
- There is no production authentication or server-side database. SQLite is
  not connected in this prototype.

## Possible next steps

- Connect a server-side database such as SQLite for persistent place and report
  data.
- Add authentication, report moderation, and clear update-provenance rules.
- Expand automated tests and continue improving accessibility.
- Replace demonstration content with a carefully verified data workflow.
