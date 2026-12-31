"""Exact product photos; social-use permission is independent of website display.

Assets are read from the live guide's catalogue references and matched to an
explicit permission record for the exact URL and ASIN. Missing, duplicate, or
unapproved images block the slot before any post/upload attempt.
"""
import hashlib
import json
import pathlib
import re
from datetime import date, timedelta
from dataclasses import dataclass
from io import BytesIO
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "automation" / "approved-product-photos.json"

@dataclass
class ProductPhoto:
    asin: str
    name: str
    source: str
    note: str
    image: Image.Image
    fingerprint: str

def _sections():
    source = (ROOT / "src/data/guides.ts").read_text()
    return {m.group(1): section for section in re.split(r'(?=(?:"slug"|\bslug)\s*:\s*"[a-z0-9-]+")',source)
            if (m := re.match(r'(?:"slug"|slug)\s*:\s*"([a-z0-9-]+)"',section))}

def _field(section, key):
    m = re.search(r'(?:"'+key+r'"|\b'+key+r')\s*:\s*("(?:[^"\\]|\\.)*")', section)
    return json.loads(m[1]) if m else ""

def bare_products(slug):
    section = _sections().get(slug)
    if section is None: raise ValueError("Guide does not exist: "+slug)
    found = []
    if re.search(r'(?:"fashionPicks"|fashionPicks)\s*:', section):
        remaining = re.split(r'(?:"fashionPicks"|fashionPicks)\s*:',section,1)[1]
        for part in re.split(r'(?=(?:"name"|\bname)\s*:\s*")',remaining)[1:]:
            name, url, image = (_field(part,k) for k in ("name","url","image"))
            match = re.search(r'/dp/([A-Z0-9]{10})(?:\?|/|$)',url)
            if match and image and name and "tag=skinandshadeweb-21" in url:
                found.append((match[1],name,image,_field(part,"bestFor") or _field(part,"benefit")))
    product_asins = re.search(r'(?:"productAsins"|productAsins)\s*:\s*\[([^\]]*)\]',section)
    if product_asins:
        asins = re.findall(r'"([A-Z0-9]{10})"',product_asins[1])
        products=(ROOT / "src/data/products.ts").read_text()
        for part in re.split(r'(?=(?:"asin"|\basin)\s*:\s*"[A-Z0-9]{10}")',products)[1:]:
            asin=_field(part,"asin")
            image=_field(part,"image")
            if asin in asins and image:
                found.append((asin,(_field(part,"brand")+" "+_field(part,"title")).strip(),image,_field(part,"bestFor")))
    unique={}
    for p in found:
        unique.setdefault(p[0],p)
    return list(unique.values())

def image_key(url):
    path=urlparse(url).path
    if "/images/I/" in path: return path.rsplit("/",1)[-1].split(".")[0]
    return url.split("?")[0]

def _load(url):
    if urlparse(url).scheme != "https": raise ValueError("Photo must be HTTPS")
    request=Request(url,headers={"User-Agent":"SkinAndShade creative validation"})
    with urlopen(request,timeout=15) as r:
        if not (r.headers.get("Content-Type") or "").startswith("image/"):
            raise ValueError("Photo response is not an image")
        raw=r.read(12_000_001)
    if len(raw)>12_000_000: raise ValueError("Photo too large")
    with Image.open(BytesIO(raw)) as im:
        im.load()
        if min(im.size)<300: raise ValueError("Photo resolution too low")
        return ImageOps.exif_transpose(im).convert("RGB")

def _visual_hash(im):
    # Exact normalized visual fingerprint eliminates copies at different sizes.
    return hashlib.sha256(im.resize((64,64),Image.Resampling.LANCZOS).tobytes()).hexdigest()

# Dec 30: the three previously reported gift ASINs opened the exact Amazon.in
# product pages via both untagged /dp/ and /gp/product/ routes; both Bryan &
# Candy sets were in stock and their approved photos match the variants.
# NutriGlow remains excluded: approved photo depicts a different facial kit.
# Keratin's old approved photo depicts a different two-piece kit; its exact
# merchant photo is website-only until cleared for social reuse. Engage's
# listing opened but no available purchase control/stock was verified.
# Dec 30 jacket fallback preflight: this coat opened its exact product page
# but did not expose an available purchase control; withhold from promotion.
MERCHANT_LINK_HOLDS = frozenset(("B07DXVJSQ5", "B0FSKGNCQB", "B0CSK7YP3H", "B0FKHL27DG"))

REEL_CHANNELS = ("instagram", "facebook")
# Owner rotation change, 31 Dec 2026: occasion uses unused products; seasonal
# IG/LinkedIn can rotate existing inventory, prioritizing never-used and oldest.
# Facebook retains its existing strict Reel policy.

def _reel_usage(platform, slot, history, reel_histories):
    if reel_histories is None:
        if history is None:
            reel_histories = {}
            for channel in REEL_CHANNELS:
                state = ROOT / "automation" / (channel+"-state.json")
                # Both ledgers must be readable in production.
                reel_histories[channel] = json.loads(state.read_text())
        else:
            reel_histories = {platform: history}
    records=[]
    for channel, ledger in reel_histories.items():
        if channel not in REEL_CHANNELS: continue
        for key, value in ledger.items():
            if key[:10] > slot[:10] or value.get("status") not in ("published","attempted"): continue
            if not (value.get("product_asins") or value.get("photo_sources")): continue
            records.append((key, value))
    records.sort(key=lambda kv:(kv[1].get("recorded_at",kv[0]),kv[0]),reverse=True)
    forbidden_asins=set()
    forbidden_images=set()
    last_asin={}
    last_image={}
    for i,(key,record) in enumerate(records):
        asins=set(record.get("product_asins",[]))
        images={image_key(url) for url in record.get("photo_sources",[]) if url}
        for asin in asins: last_asin.setdefault(asin,key[:10])
        for image in images: last_image.setdefault(image,key[:10])
        forbidden_asins.update(asins)
        forbidden_images.update(images)
    return forbidden_asins,forbidden_images,last_asin,last_image

def select_photos(slug, platform, slot, count=3, *, loader=_load, approvals=None, history=None, reel_histories=None):
    approved = json.loads(MANIFEST.read_text()) if approvals is None else approvals
    visual = platform in REEL_CHANNELS
    rotation = platform in ("instagram", "linkedin") and slot.endswith("-pm")
    occasion = platform in ("instagram", "linkedin") and slot.endswith("-am")
    if visual:
        forbidden_asins,forbidden_images,last_asin,last_image=_reel_usage(platform,slot,history,reel_histories)
    if history is None:
        state = ROOT / "automation" / (platform+"-state.json")
        history=json.loads(state.read_text()) if state.exists() else {}
    prior = [v for k,v in sorted(history.items(),reverse=True) if k < slot and v.get("status")=="published"]
    own_used = {a for k,v in history.items() if k < slot and v.get("status") in ("published","attempted") for a in v.get("product_asins",[])}
    own_images = {image_key(u) for k,v in history.items() if k < slot and v.get("status") in ("published","attempted") for u in v.get("photo_sources",[]) if u}
    own_last = {}
    for k,v in sorted(history.items(),reverse=True):
        if k < slot and v.get("status") in ("published","attempted"):
            for a in v.get("product_asins",[]): own_last.setdefault(a,k[:10])
    previous_sets = [set(x.get("product_asins",[])) for x in prior[:6]]
    # Avoid the same exact product set on another channel on the same date,
    # if a different eligible set exists. Composition is also channel-specific.
    other_sets=[]
    for other in ("instagram","facebook","linkedin"):
        if other==platform: continue
        state=ROOT/"automation"/(other+"-state.json")
        if state.exists():
            other_sets.extend(set(x.get("product_asins",[])) for k,x in json.loads(state.read_text()).items() if k.startswith(slot[:10]) and x.get("status")=="published")
    recent_heroes = {x.get("product_asins",[""])[0] for x in prior[:4] if x.get("product_asins")}
    seen_counts={}
    for i,record in enumerate(prior[:10]):
        for asin in record.get("product_asins",[]): seen_counts[asin]=seen_counts.get(asin,0)+(10-i)
    from automation.reel_editorial import EDITORIAL, visual_rank
    candidates=[]
    for asin,name,source,note in bare_products(slug):
        record=approved.get(asin,{})
        if asin in MERCHANT_LINK_HOLDS or record.get("source")!=source or platform not in record.get("channels",[]) or not record.get("permission"):
            continue
        if visual and asin not in EDITORIAL:
            continue
        if visual and not rotation and (asin in forbidden_asins or image_key(source) in forbidden_images):
            continue
        if occasion and (asin in own_used or image_key(source) in own_images):
            continue
        candidates.append((asin,name,source,note))
    seed=lambda asin: hashlib.sha256((platform+slot+asin).encode()).hexdigest()
    if visual:
        candidates.sort(key=lambda p:(max(last_asin.get(p[0],""),last_image.get(image_key(p[2]),"")),visual_rank(slug,p[0]),seed(p[0])))
    else:
        candidates.sort(key=lambda p:(own_last.get(p[0],""),seen_counts.get(p[0],0),seed(p[0])))
    photos=[]; urls=set(); hashes=set()
    for asin,name,source,note in candidates:
        key=image_key(source)
        if key in urls: continue
        try:
            im=loader(source)
            fp=_visual_hash(im)
        except (OSError,ValueError,TimeoutError): continue
        if fp in hashes: continue
        photos.append(ProductPhoto(asin,name,source,note,im,fp)); urls.add(key); hashes.add(fp)
    if len(photos)<count:
        reason="fresh, cross-channel social-cleared" if visual and not rotation else "distinct social-cleared"
        raise RuntimeError(f"Slot held: need {count} {reason} photos for {slug}; found {len(photos)}")
    if visual and not rotation:
        # The shared workflow concurrency group serializes the production
        # selection/publish/ledger write. FB also uses a distinct lead order.
        chosen=photos[:count]
        if platform=="facebook" and len(chosen)>1:
            chosen[0],chosen[1]=chosen[1],chosen[0]
        return chosen
    def platform_rank(asin):
        rank=visual_rank(slug,asin)
        if platform=="facebook" and rank in (0,1): return 1-rank
        return rank
    # No repeated product within a Reel; choose a fresh hero and different set.
    import itertools
    def last_used(p):
        return max(own_last.get(p.asin,""),last_asin.get(p.asin,"") if visual else "",last_image.get(image_key(p.source),"") if visual else "")
    combos=sorted(itertools.combinations(photos,count),key=lambda combo:(
        tuple(sorted((last_used(p) for p in combo),reverse=True)),
        set(p.asin for p in combo) in other_sets,
        sum(platform_rank(p.asin) for p in combo) if visual else 0,
        sum(seen_counts.get(p.asin,0) for p in combo)))

    for combo in combos:
        if set(p.asin for p in combo) in previous_sets: continue
        order=sorted(combo,key=lambda p:(p.asin in recent_heroes,last_used(p),platform_rank(p.asin),seen_counts.get(p.asin,0),seed(p.asin)) if visual else (p.asin in recent_heroes,last_used(p),seen_counts.get(p.asin,0),seed(p.asin)))
        if order[0].asin in recent_heroes: continue
        return order
    raise RuntimeError("Slot held: recent creative product set/hero would repeat; add a fresh approved asset")
