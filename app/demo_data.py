from dataclasses import dataclass
from datetime import datetime, timedelta, timezone


@dataclass(frozen=True)
class FacilityAvailability:
    name: str
    icon: str
    status: str


@dataclass(frozen=True)
class DemoCommunityUpdate:
    facility: str
    status: str
    minutes_ago: int


@dataclass(frozen=True)
class DisplayCommunityUpdate:
    facility: str
    status: str
    reported_at: str
    timestamp_label: str
    age_label: str
    freshness_label: str
    freshness_class: str


def _facility_statuses(
    wifi: str,
    drinking_water: str,
    seating: str,
    charging: str,
    toilets: str,
    wheelchair_accessibility: str,
) -> tuple[FacilityAvailability, ...]:
    return (
        FacilityAvailability("Wi-Fi", "wifi", wifi),
        FacilityAvailability("Drinking water", "water", drinking_water),
        FacilityAvailability("Seating", "seating", seating),
        FacilityAvailability("Charging", "charging", charging),
        FacilityAvailability("Toilets", "toilet", toilets),
        FacilityAvailability("Wheelchair accessibility", "accessibility", wheelchair_accessibility),
    )


def _demo_updates(
    recent_facility: str,
    recent_status: str,
    recent_minutes_ago: int,
    older_facility: str,
    older_status: str,
    older_minutes_ago: int,
) -> tuple[DemoCommunityUpdate, ...]:
    return (
        DemoCommunityUpdate(recent_facility, recent_status, recent_minutes_ago),
        DemoCommunityUpdate(older_facility, older_status, older_minutes_ago),
    )


@dataclass(frozen=True)
class DemoPlace:
    slug: str
    name: str
    category: str
    area: str
    description: str
    visual: str
    facilities: tuple[str, ...]
    facility_statuses: tuple[FacilityAvailability, ...]
    community_updates: tuple[DemoCommunityUpdate, ...]


def build_community_updates(
    place: DemoPlace,
    now: datetime | None = None,
) -> tuple[DisplayCommunityUpdate, ...]:
    current_time = now or datetime.now(timezone.utc)
    updates = []

    for update in place.community_updates:
        reported_at = current_time - timedelta(minutes=update.minutes_ago)
        age_label = _format_age(update.minutes_ago)
        is_recent = update.minutes_ago <= 6 * 60
        updates.append(
            DisplayCommunityUpdate(
                facility=update.facility,
                status=update.status,
                reported_at=reported_at.isoformat(),
                timestamp_label=reported_at.strftime("%b %d, %Y · %I:%M %p UTC"),
                age_label=age_label,
                freshness_label="Recent" if is_recent else "Older report",
                freshness_class="fresh" if is_recent else "older",
            )
        )

    return tuple(updates)


def _format_age(minutes_ago: int) -> str:
    if minutes_ago < 60:
        return f"{minutes_ago} min ago"
    if minutes_ago < 24 * 60:
        hours = minutes_ago // 60
        return f"{hours} hr ago"

    days = minutes_ago // (24 * 60)
    return f"{days} day{'s' if days != 1 else ''} ago"


PLACE_CATEGORIES = (
    "Cafes",
    "Libraries",
    "Parks",
    "Restaurants",
    "Public spaces",
    "Study spaces",
)

AVAILABILITY_STATUSES = (
    "Available",
    "Limited",
    "Unavailable",
    "Not confirmed",
)

DEMO_PLACES = (
    DemoPlace(
        slug="goodleaf-coffee",
        name="Goodleaf Coffee",
        category="Cafes",
        area="Willowbend",
        description="A bright, plant-filled café concept for a quiet break and a good cup.",
        visual="cafe",
        facilities=("Wi-Fi", "Seating", "Charging"),
        facility_statuses=_facility_statuses(
            "Available", "Limited", "Available", "Available", "Not confirmed", "Limited"
        ),
        community_updates=_demo_updates(
            "Wi-Fi", "Available", 42, "Seating", "Limited", 3 * 24 * 60 + 15
        ),
    ),
    DemoPlace(
        slug="northstar-roastery",
        name="Northstar Roastery",
        category="Cafes",
        area="Eastbank",
        description="A fictional neighborhood coffee stop with room to linger over a warm drink.",
        visual="cafe",
        facilities=("Wi-Fi", "Counter seating", "Drinking water"),
        facility_statuses=_facility_statuses(
            "Limited", "Available", "Available", "Not confirmed", "Not confirmed", "Unavailable"
        ),
        community_updates=_demo_updates(
            "Drinking water", "Available", 72, "Seating", "Available", 2 * 24 * 60 + 35
        ),
    ),
    DemoPlace(
        slug="juniper-reading-room",
        name="Juniper Reading Room",
        category="Libraries",
        area="Westhaven",
        description="A welcoming library concept with quiet corners for reading and reflection.",
        visual="library",
        facilities=("Reading tables", "Wi-Fi", "Drinking water"),
        facility_statuses=_facility_statuses(
            "Available", "Available", "Available", "Limited", "Available", "Available"
        ),
        community_updates=_demo_updates(
            "Wi-Fi", "Available", 24, "Charging", "Limited", 1 * 24 * 60 + 40
        ),
    ),
    DemoPlace(
        slug="maple-street-library",
        name="Maple Street Library",
        category="Libraries",
        area="Old Town",
        description="A fictional community library with open tables and space to settle in.",
        visual="library",
        facilities=("Seating", "Charging", "Accessible entry"),
        facility_statuses=_facility_statuses(
            "Not confirmed", "Limited", "Available", "Available", "Available", "Limited"
        ),
        community_updates=_demo_updates(
            "Seating", "Available", 55, "Drinking water", "Limited", 4 * 24 * 60 + 10
        ),
    ),
    DemoPlace(
        slug="fern-and-field-park",
        name="Fern & Field Park",
        category="Parks",
        area="Willowbend",
        description="A leafy green-space concept for a gentle walk, a picnic, or a pause.",
        visual="park",
        facilities=("Walking paths", "Seating", "Drinking water"),
        facility_statuses=_facility_statuses(
            "Unavailable", "Available", "Available", "Unavailable", "Available", "Limited"
        ),
        community_updates=_demo_updates(
            "Drinking water", "Available", 32, "Seating", "Available", 2 * 24 * 60 + 5
        ),
    ),
    DemoPlace(
        slug="mosslight-commons",
        name="Mosslight Commons",
        category="Parks",
        area="South Garden",
        description="A fictional pocket park imagined as a shady place to catch your breath.",
        visual="park",
        facilities=("Shade", "Seating", "Water fountain"),
        facility_statuses=_facility_statuses(
            "Unavailable", "Not confirmed", "Available", "Unavailable", "Not confirmed", "Limited"
        ),
        community_updates=_demo_updates(
            "Drinking water", "Not confirmed", 48, "Seating", "Available", 3 * 24 * 60 + 25
        ),
    ),
    DemoPlace(
        slug="the-corner-table",
        name="The Corner Table",
        category="Restaurants",
        area="Eastbank",
        description="A relaxed bistro concept for sharing a meal and making an evening of it.",
        visual="restaurant",
        facilities=("Indoor seating", "Outdoor seating", "Drinking water"),
        facility_statuses=_facility_statuses(
            "Limited", "Available", "Available", "Not confirmed", "Available", "Limited"
        ),
        community_updates=_demo_updates(
            "Seating", "Available", 64, "Toilets", "Available", 2 * 24 * 60 + 55
        ),
    ),
    DemoPlace(
        slug="hearth-and-herb-kitchen",
        name="Hearth & Herb Kitchen",
        category="Restaurants",
        area="Market Quarter",
        description="A fictional neighborhood kitchen with a warm, easy-going feel.",
        visual="restaurant",
        facilities=("Seating", "Wi-Fi", "Accessible entry"),
        facility_statuses=_facility_statuses(
            "Available", "Available", "Limited", "Limited", "Available", "Available"
        ),
        community_updates=_demo_updates(
            "Wi-Fi", "Available", 38, "Seating", "Limited", 1 * 24 * 60 + 20
        ),
    ),
    DemoPlace(
        slug="lantern-square",
        name="Lantern Square",
        category="Public spaces",
        area="Central Ward",
        description="An open civic-plaza concept for meeting up or taking the long way across town.",
        visual="public",
        facilities=("Open space", "Seating", "Drinking water"),
        facility_statuses=_facility_statuses(
            "Unavailable", "Available", "Available", "Unavailable", "Not confirmed", "Limited"
        ),
        community_updates=_demo_updates(
            "Drinking water", "Available", 18, "Wheelchair accessibility", "Limited", 5 * 24 * 60 + 5
        ),
    ),
    DemoPlace(
        slug="northstep-study-hall",
        name="Northstep Study Hall",
        category="Study spaces",
        area="Hillview",
        description="A fictional quiet study-space concept with practical places to plug in.",
        visual="study",
        facilities=("Wi-Fi", "Desk seating", "Charging"),
        facility_statuses=_facility_statuses(
            "Available", "Limited", "Available", "Available", "Available", "Available"
        ),
        community_updates=_demo_updates(
            "Charging", "Available", 27, "Drinking water", "Limited", 2 * 24 * 60 + 45
        ),
    ),
)
