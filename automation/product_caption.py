from automation.campaign_tracks import hook_for, planned_track

def product_caption(slug,url,slot,platform,photos):
    track=planned_track(slot[:10],slot,platform)
    hook=hook_for(slot[:10],slot,platform)
    if platform in ("instagram","facebook"):
        from automation.reel_editorial import copy_for_photo
        items="\n".join("• "+copy_for_photo(p.asin)[0] for p in photos)
    else:
        items="\n".join("• "+p.name for p in photos)
    tip="Check your chosen size, fit and delivery for your PIN code." if track=="occasion" else "Compare the details, fit or pack size before buying."
    tracked=url+"?utm_source="+platform+"&utm_medium=organic_social&utm_campaign="+track+"&utm_content="+slot
    cta=("Compare the real picks at skinandshade.shop (link in bio).\n"+tracked if platform=="instagram" else "Compare the real picks → "+tracked)
    tag="#OccasionStyle" if track=="occasion" else "#WinterEssentials"
    if platform in ("instagram","facebook"):
        # Keep the material connection visible without expanding the caption.
        return "Affiliate: We may earn a commission from purchases through our website.\n"+hook+"\n\n"+items+"\n\n"+tip+"\n\n"+cta+"\nFollow SkinAndShade for more finds.\n\n#SkinAndShade "+tag+" #IndiaShopping"
    return "Affiliate: We may earn a commission from purchases through our website.\n"+hook+"\n\n"+items+"\n\n"+tip+"\n\n"+cta+"\n\n#SkinAndShade "+tag+" #IndiaShopping"
