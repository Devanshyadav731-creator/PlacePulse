from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.demo_data import (
    AVAILABILITY_STATUSES,
    DEMO_PLACES,
    PLACE_CATEGORIES,
    build_community_updates,
)

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(title="PlacePulse")
app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static",
)
templates = Jinja2Templates(directory=BASE_DIR / "templates")


@app.get("/", response_class=HTMLResponse)
async def home(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"title": "PlacePulse", "current_page": "home"},
    )


@app.get("/explore", response_class=HTMLResponse)
async def explore(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="explore.html",
        context={
            "title": "Explore Places",
            "current_page": "explore",
            "places": DEMO_PLACES,
            "categories": PLACE_CATEGORIES,
        },
    )


@app.get("/about", response_class=HTMLResponse)
async def about(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request=request,
        name="about.html",
        context={"title": "About PlacePulse", "current_page": "about"},
    )


@app.get("/places/{slug}", response_class=HTMLResponse)
async def place_detail(request: Request, slug: str) -> HTMLResponse:
    place = next((item for item in DEMO_PLACES if item.slug == slug), None)
    if place is None:
        return templates.TemplateResponse(
            request=request,
            name="not_found.html",
            context={"title": "Place not found", "current_page": "explore"},
            status_code=404,
        )

    return templates.TemplateResponse(
        request=request,
        name="place_detail.html",
        context={
            "title": place.name,
            "current_page": "explore",
            "place": place,
            "community_updates": build_community_updates(place),
            "availability_statuses": AVAILABILITY_STATUSES,
        },
    )


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
