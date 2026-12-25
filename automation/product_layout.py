"""Product-first creative layout; text and product pixels never overlap."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

def font(n,bold=True):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)

def wrap(draw,txt,rect,size,color,bold=True):
    x,y,w,h=rect
    for n in range(size,21,-2):
        f=font(n,bold); lines=[]; line=''
        for word in txt.split():
            test=(line+' '+word).strip()
            if line and draw.textlength(test,font=f)>w:
                lines.append(line);line=word
            else:line=test
        if line:lines.append(line)
        step=int(n*1.22)
        if len(lines)*step<=h and all(draw.textlength(l,font=f)<=w for l in lines):
            for i,l in enumerate(lines):draw.text((x+w/2,y+i*step),l,font=f,fill=color,anchor='mt')
            return
    raise RuntimeError('Text exceeds dedicated safe band: '+txt[:60])

def palette(track,platform):
    if platform == "facebook": return ("#F2F6F2","#203C35","#39715C")
    return ("#FFF5ED","#35212A","#8D2850") if track=="occasion" else ("#EEF4F8","#233745","#415E78")

def reel_frame(track,platform,hook,sub,index,product=None):
    # UI safety: keep content away from top controls, right action rail and
    # bottom caption/nav; no overlay is ever painted on the product rectangle.
    bg,ink,accent=palette(track,platform)
    im=Image.new("RGB",(1080,1920),bg);d=ImageDraw.Draw(im)
    d.text((90,195),"SKINANDSHADE  /  "+track.upper(),font=font(30),fill=accent)
    wrap(d,hook,(90,245,830,140),62,ink)
    d.rounded_rectangle((70,405,930,1330),radius=28,fill="white")
    box=None
    if product is not None:
        photo=ImageOps.contain(product.image,(790,850),Image.Resampling.LANCZOS)
        box=(500-photo.width//2,868-photo.height//2,photo)
        wrap(d,product.name,(90,1350,830,100),43,ink)
        wrap(d,sub,(90,1462,830,67),32,accent,False)
    else:
        wrap(d,sub,(120,650,760,445),78,ink)
        wrap(d,"skinandshade.shop",(90,1388,830,90),52,accent)
    for j in range(6):
        d.rounded_rectangle((95+j*136,1550,211+j*136,1558),radius=4,fill=accent if j<=index else "#C6C0C4")
    return im,box

def linkedin_frame(track,hook,photos,cta,path):
    bg,ink,accent=palette(track,"linkedin")
    im=Image.new("RGB",(1080,1350),bg);d=ImageDraw.Draw(im)
    d.text((55,40),"SKINANDSHADE  /  "+track.upper(),font=font(31),fill=accent)
    wrap(d,hook,(50,100,980,160),74,ink)
    # Three distinct full product shots, no face crops, labels outside images.
    for j,p in enumerate(photos):
        x=45+j*335
        d.rounded_rectangle((x,290,x+320,975),radius=21,fill="white")
        photo=ImageOps.contain(p.image,(294,475),Image.Resampling.LANCZOS)
        im.paste(photo,(x+160-photo.width//2,535-photo.height//2))
        d=ImageDraw.Draw(im)
        wrap(d,p.name,(x+12,790,296,172),35,ink)
    d.rounded_rectangle((55,1002,1025,1118),radius=24,fill=accent)
    wrap(d,cta,(80,1032,920,79),44,"white")
    wrap(d,"skinandshade.shop",(55,1178,970,80),50,ink)
    wrap(d,"Affiliate links on our website",(55,1260,970,50),27,ink,False)
    Path(path).parent.mkdir(parents=True,exist_ok=True)
    im.save(path,"JPEG",quality=94,optimize=True)
