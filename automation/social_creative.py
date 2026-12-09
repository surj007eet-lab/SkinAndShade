from PIL import Image, ImageDraw, ImageFont
import textwrap, hashlib

def render(title, path, platform, detail=''):
    seed=int(hashlib.sha256(title.encode()).hexdigest()[:8],16)
    bg,ink,accent=[('#F5E7DD','#322328','#85254F'),('#E7EDE8','#233B35','#355F50'),('#F1E8D5','#392F25','#855A32')][seed%3]
    im=Image.new('RGB',(1080,1350),bg)
    d=ImageDraw.Draw(im)
    def font(n,bold=True):
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
    def centered(t,y,n,c=ink):
        d.text((540,y),t,font=font(n),fill=c,anchor='mt')
    d.rounded_rectangle((48,48,1032,1302),radius=36,outline=accent,width=4)
    centered('SKINANDSHADE  /  SHOPPING EDIT',90,30,accent)
    centered('BEFORE YOU BUY',170,62,accent)
    lines=textwrap.wrap(title, width=24)
    size=57 if len(lines)<=4 else 44
    for i,line in enumerate(lines[:6]):
        centered(line,265+i*(size+12),size)
    y=720
    d.rounded_rectangle((100,y,980,1080),radius=40,fill=accent)
    centered('CHECK THE DETAILS',y+45,48,'white')
    for i,line in enumerate(['Compare your options','Choose what fits your needs','Read our shopping guide']):
        centered(line,y+130+i*57,34,'white')
    centered('LINK IN BIO' if platform=='instagram' else 'READ THE GUIDE IN THE POST',1130,34,accent)
    centered('skinandshade.shop',1200,52,accent)
    im.save(path,'JPEG',quality=92)
