"""Owner-approved daily occasion/season pair. Dates are IST, not generic rotation."""
from datetime import date

PARTY = "christmas-new-year-party-outfits-for-women-india"
NYE = "new-years-eve-party-outfits-women-india-2027"
GIFTS = "affordable-beauty-gift-sets-for-women"
WEDDING = "elegant-wedding-guest-outfits"

# Each pair is (occasion guide, seasonal guide). Maintain a rolling dated plan
# from verified product/keyword research. Expired or unplanned days fail closed.
TRACK_PLAN = {
    "2026-12-25": (PARTY, "best-thermal-wear-for-women-india"),
    "2026-12-26": ("new-years-eve-party-outfits-women-india-2027", "winter-travel-accessories-for-women-india"),
    "2026-12-27": (PARTY, "winter-cardigans-sweaters-for-women-india"),
    "2026-12-28": (GIFTS, "dry-lips-everyday-care"),
    "2026-12-29": (NYE, "winter-travel-accessories-for-women-india"),
    "2026-12-30": (PARTY, "best-face-moisturizers-for-dry-skin-winter-india"),
    "2026-12-31": (GIFTS, "fleece-lined-winter-leggings-stockings-for-women-india"),
    "2027-01-01": ("winter-travel-accessories-for-women-india", "winter-office-outfits-for-women-india"),
    "2027-01-02": (WEDDING, "winter-office-outfits-for-women-india"),
    "2027-01-03": (GIFTS, "best-thermal-wear-for-women-india"),
    "2027-01-04": ("winter-travel-accessories-for-women-india", "dry-lips-everyday-care"),
    "2027-01-05": (WEDDING, "winter-cardigans-sweaters-for-women-india"),
    "2027-01-06": (WEDDING, "best-body-lotions-for-dry-skin-in-winter-india"),
    "2027-01-07": ("winter-travel-accessories-for-women-india", "best-winter-jackets-for-women-india"),
    "2027-01-08": (WEDDING, "dry-lips-everyday-care"),
    "2027-01-09": (GIFTS, "best-face-moisturizers-for-dry-skin-winter-india"),
}

# Short fresh hooks, grounded in the same live product guides.
OCCASION_HOOKS = {
    "2026-12-25": "Christmas dinner look?",
    "2026-12-26": "New Year plans? Match your venue.",
    "2026-12-27": "Sequins or a jumpsuit?",
    "2026-12-28": "New Year beauty gift ideas",
    "2026-12-29": "Dinner or rooftop countdown?",
    "2026-12-30": "One statement outfit for NYE",
    "2026-12-31": "Last-minute New Year beauty gifts",
    "2027-01-01": "A New Year gift for a winter traveller",
    "2027-01-02": "Winter wedding guest looks",
    "2027-01-03": "A beauty gift for their routine",
    "2027-01-04": "A useful gift for a chilly getaway",
    "2027-01-05": "Planning a winter wedding look?",
    "2027-01-06": "Dress for the winter wedding venue",
    "2027-01-07": "Practical gifts for a winter traveller",
    "2027-01-08": "One outfit, more than one celebration",
    "2027-01-09": "Gift a little everyday care",
}
SEASON_HOOKS = {
    "2026-12-25":"Cold outside? Start with thermals",
    "2026-12-26":"Heading on a winter trip?",
    "2026-12-27":"Cardigan or pullover?",
    "2026-12-28":"Dry lips in winter?",
    "2026-12-29":"Heading to the hills? Pack smarter.",
    "2026-12-30":"Winter skin feeling dry?",
    "2026-12-31":"Fleece tights for chilly evenings?",
    "2027-01-01":"Warm looks for the office",
    "2027-01-02":"Warm looks for the office",
    "2027-01-03":"A warm base under your kurta",
    "2027-01-04":"Tube or stick for dry winter lips?",
    "2027-01-05":"Knits that layer into your wardrobe",
    "2027-01-06":"Choose a lotion for dry winter skin",
    "2027-01-07":"Find a practical jacket for your day",
    "2027-01-08":"Tube or stick for dry winter lips?",
    "2027-01-09":"Choose moisture for your skin type",
}

# Same-track separate live guides prevent two Reels exhausting a five-pick guide.
# Only upcoming slots are changed; original dates and times remain intact.
FACEBOOK_GUIDE_OVERRIDES = {
    "2026-12-29": ("winter-travel-accessories-for-women-india", "New Year getaway? Pack layers, not outfits."),
    "2026-12-30": ("best-body-lotions-for-dry-skin-in-winter-india", "Winter body-care picks"),
    "2026-12-31": (NYE, "Last-minute party styling"),
    "2027-01-01": ("dry-lips-everyday-care", "Dry lips in winter?"),
    "2027-01-04": ("best-winter-jackets-for-women-india", "A warm, practical gift? Check fit"),
    "2027-01-05": ("best-winter-jackets-for-women-india", "Which winter jacket fits your day?"),
    "2027-01-06": (GIFTS, "A gift for their everyday routine"),
    "2027-01-07": ("winter-office-outfits-for-women-india", "Warm looks for the office"),
    "2027-01-08": ("winter-cardigans-sweaters-for-women-india", "Gifting a warm removable knit?"),
    "2027-01-09": ("best-body-lotions-for-dry-skin-in-winter-india", "Winter body-care picks"),
}

def planned_track(day, slot, platform):
    day = str(day)
    if platform == "facebook":
        # One daily slot: alternate occasion and season, and use a distinct
        # composition and product order, not the Instagram file.
        return "occasion" if (date.fromisoformat(day) - date(2026, 12, 25)).days % 2 == 0 else "season"
    if not str(slot).endswith(("-am", "-pm")):
        raise ValueError("Expected a dated AM or PM slot")
    return "occasion" if str(slot).endswith("-am") else "season"

def planned_slug(day, slot, platform):
    day = str(day)
    pair = TRACK_PLAN.get(day)
    if not pair:
        raise RuntimeError("No dated occasion/season plan; hold slot for research")
    # Owner-authorized Dec 29 holiday getaway campaign; preserve the completed LinkedIn AM slot.
    if day == "2026-12-29" and platform == "instagram" and str(slot).endswith("-am"):
        return "winter-travel-accessories-for-women-india"
    # Dec 31 gift Reel has only two never-featured approved products.
    # A warm New Year gift is a relevant alternative; LinkedIn keeps beauty gifts.
    if day == "2026-12-31" and platform == "instagram" and str(slot).endswith("-am"):
        return "best-winter-jackets-for-women-india"
    if platform=="facebook" and day in FACEBOOK_GUIDE_OVERRIDES:
        return FACEBOOK_GUIDE_OVERRIDES[day][0]
    return pair[0 if planned_track(day, slot, platform) == "occasion" else 1]

def hook_for(day, slot, platform):
    if str(day) == "2026-12-29" and platform == "instagram" and str(slot).endswith("-am"):
        return "New Year getaway? Pack smart."
    if str(day) == "2026-12-31" and platform == "instagram" and str(slot).endswith("-am"):
        return "A warm, practical New Year gift?"
    if platform=="facebook" and str(day) in FACEBOOK_GUIDE_OVERRIDES:
        return FACEBOOK_GUIDE_OVERRIDES[str(day)][1]
    table = OCCASION_HOOKS if planned_track(day, slot, platform) == "occasion" else SEASON_HOOKS
    return table[str(day)]
