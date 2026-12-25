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

def editorial_font(size, serif=False, bold=True):
    family="DejaVuSerif" if serif else "DejaVuSans"
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/"+family+("-Bold" if bold else "")+".ttf",size)

def editor_text(d,txt,rect,max_size,color,serif=False,align="center",bold=True):
    x,y,w,h=rect
    for size in range(max_size,23,-2):
        f=editorial_font(size,serif,bold); lines=[]; line=""
        for word in txt.split():
            trial=(line+" "+word).strip()
            if line and d.textlength(trial,font=f)>w:
                lines.append(line);line=word
            else: line=trial
        if line: lines.append(line)
        step=int(size*1.17)
        if len(lines)*step<=h and all(d.textlength(l,font=f)<=w for l in lines):
            for j,l in enumerate(lines):
                d.text((x+w/2 if align=="center" else x,y+j*step),l,font=f,anchor="mt" if align=="center" else "lt",fill=color)
            return
    raise RuntimeError("Headline or label exceeds editorial safe band: "+txt)

def _star(d,x,y,r,color):
    d.polygon([(x,y-r),(x+r//4,y-r//4),(x+r,y),(x+r//4,y+r//4),(x,y+r),(x-r//4,y+r//4),(x-r,y),(x-r//4,y-r//4)],fill=color)

def reel_frame(track,platform,hook,sub,index,product=None,*,label="",cta_lines=()):
    # Pinterest-inspired editorial composition with original, uncropped catalogue
    # image in its own frame. Source pixels are not repainted or generated.
    ig=platform=="instagram"
    if ig:
        styles=([("#401326","#A13B60","#F8D797"),("#281626","#6F395B","#F5D69C"),("#53312E","#AB6053","#FFDEA6"),("#351423","#7E3951","#FFDEAD")]
                if track=="occasion" else [("#0F3540","#3D727E","#F4DCA7"),("#273F4B","#577F8C","#F1DBA5"),("#334B3A","#6B8C71","#F7E0AC"),("#163640","#426D7A","#F6DCA3")])
        dark,light,accent=styles[index%4]; ink="#FFF7EA"
    else:
        styles=([("#F8E7D7","#ECD0BE","#8B3B32"),("#EADCD2","#F5EBDD","#683B46"),("#E7DCC7","#F8ECD7","#8A4C36"),("#F7E5D6","#ECCAB5","#75382B")]
                if track=="occasion" else [("#E2F1ED","#BBDDD1","#215A4C"),("#E7EBDC","#CBD7BD","#36554B"),("#E5EFF5","#CDDDE7","#31556A"),("#E5EFEA","#C4DFD2","#24564B")])
        dark,light,accent=styles[index%4];ink="#203834" if track=="season" else "#442727"
    # Draw backgrounds directly; photo itself is kept as the original asset.
    from PIL import ImageColor
    a,b=ImageColor.getrgb(dark),ImageColor.getrgb(light)
    im=Image.new("RGB",(1080,1920));d=ImageDraw.Draw(im)
    for y in range(1920):
        t=y/1919; col=tuple(round(a[k]*(1-t)+b[k]*t) for k in range(3))
        d.line((0,y,1080,y),fill=col)
    if ig:
        d.ellipse((-270,250,260,840),outline=accent,width=3)
        d.ellipse((830,870,1360,1460),outline=accent,width=3)
        for x,y,r in ((84,340,17),(910,235,22),(80,1150,12),(875,1400,19),(147,1480,11)):
            _star(d,x,y,r,accent)
        d.line((130,202,870,202),fill=accent,width=2)
        editor_text(d,hook,(82,255,840,163),65,ink,True)
        if product:
            frame=(79,433,923,1300)
            d.rounded_rectangle((frame[0]-8,frame[1]-8,frame[2]+8,frame[3]+8),radius=32,outline=accent,width=3)
            d.rounded_rectangle(frame,radius=25,fill="#FFFFFF")
            photo=ImageOps.contain(product.image,(790,815),Image.Resampling.LANCZOS)
            box=(501-photo.width//2,866-photo.height//2,photo)
            editor_text(d,label,(95,1334,815,105),44,ink,True)
            editor_text(d,sub,(100,1440,805,74),31,accent,bold=False)
        else:
            box=None
            d.rounded_rectangle((85,466,917,1330),radius=34,fill=dark,outline=accent,width=3)
            for j,txt in enumerate(cta_lines):
                yy=560+j*166
                _star(d,150,yy+26,18,accent)
                editor_text(d,txt,(194,yy,650,130),43,ink,False,"left",False)
            d.rounded_rectangle((177,1110,825,1256),radius=38,fill=accent)
            editor_text(d,sub,(199,1152,604,70),40,dark,False)
    else:
        # Facebook: light editorial magazine, offset photo, layered geometric
        # border and left-aligned typography; not a recoloured Instagram file.
        d.polygon([(0,0),(320,0),(0,690)],fill=accent)
        d.polygon([(1080,1000),(1080,1920),(755,1920)],fill=accent)
        d.rounded_rectangle((65,205,935,397),radius=18,fill="#FFFFFF")
        d.rectangle((65,205,77,397),fill=accent)
        editor_text(d,hook,(103,245,790,145),62,ink,True,"left")
        if product:
            d.rounded_rectangle((60,425,948,1320),radius=18,fill=accent)
            d.rounded_rectangle((85,450,923,1295),radius=12,fill="#FFFFFF")
            # photo centered in separate off-axis frame; motion never hits text
            photo=ImageOps.contain(product.image,(774,796),Image.Resampling.LANCZOS)
            box=(505-photo.width//2,872-photo.height//2,photo)
            d.rounded_rectangle((65,1332,935,1520),radius=18,fill="#FFFFFF")
            editor_text(d,label,(96,1357,820,90),43,ink,True,"left")
            editor_text(d,sub,(96,1450,820,65),30,accent,False,"left")
        else:
            box=None
            d.rounded_rectangle((65,450,935,1320),radius=20,fill="#FFFFFF")
            for j,txt in enumerate(cta_lines):
                yy=540+j*172
                d.ellipse((115,yy,151,yy+36),fill=accent)
                editor_text(d,txt,(181,yy,667,135),43,ink,False,"left",False)
            d.rounded_rectangle((108,1110,894,1249),radius=19,fill=accent)
            editor_text(d,sub,(130,1153,742,67),39,"#FFFFFF",False)
    # Website name appears on every frame above bottom UI; no merchant text label.
    d.rounded_rectangle((87,1550,919,1630),radius=25,fill=accent if ig else ink)
    editor_text(d,"skinandshade.shop",(111,1569,784,53),39,dark if ig else "#FFFFFF")
    for j in range(4):
        d.rounded_rectangle((92+j*211,1650,285+j*211,1658),radius=4,fill=accent if j<=index else ("#C69D9B" if ig else "#C6CBC5"))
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
