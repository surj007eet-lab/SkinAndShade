"""Exact product photos; social-use permission is independent of website display.

Assets are read from the live guide's catalogue references and matched to an
explicit permission record for the exact URL and ASIN. Missing, duplicate, or
unapproved images block the slot before any post/upload attempt.
"""
import hashlib
import json
import pathlib
import re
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

def select_photos(slug, platform, slot, count=3, *, loader=_load, approvals=None, history=None):
    approved = json.loads(MANIFEST.read_text()) if approvals is None else approvals
    if history is None:
        state = ROOT / "automation" / (platform+"-state.json")
        history=json.loads(state.read_text()) if state.exists() else {}
    prior = [v for k,v in sorted(history.items(),reverse=True) if k < slot and v.get("status")=="published"]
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
    candidates=[]
    for asin,name,source,note in bare_products(slug):
        record=approved.get(asin,{})
        if record.get("source")!=source or platform not in record.get("channels",[]) or not record.get("permission"):
            continue
        candidates.append((asin,name,source,note))
    seed=lambda asin: hashlib.sha256((platform+slot+asin).encode()).hexdigest()
    candidates.sort(key=lambda p:(seen_counts.get(p[0],0),seed(p[0])))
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
        raise RuntimeError(f"Slot held: need {count} distinct social-cleared photos for {slug}; found {len(photos)}")
    # No repeated product within a Reel; choose a fresh hero and different set.
    import itertools
    combos=sorted(itertools.combinations(photos,count),key=lambda combo:set(p.asin for p in combo) in other_sets)
    for combo in combos:
        if set(p.asin for p in combo) in previous_sets: continue
        order=sorted(combo,key=lambda p:(p.asin in recent_heroes,seen_counts.get(p.asin,0),seed(p.asin)))
        if order[0].asin in recent_heroes: continue
        return order
    raise RuntimeError("Slot held: recent creative product set/hero would repeat; add a fresh approved asset")
