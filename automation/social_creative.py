"""Editorial photography for article promotions. Never depicts a named listing.
Source records: https://www.pexels.com/photo/<id>/ ; license: https://www.pexels.com/license/
Do not use imagery to imply a model or brand endorses SkinAndShade.
"""
from PIL import Image, ImageDraw, ImageFont, ImageOps
from io import BytesIO
import hashlib, requests, datetime

TOPICS = [
    (('body lotion','body milk'), [8101520,6167442,8102135,8015466,7691110,6167446], 'WINTER BODY CARE', ('Dry winter skin?', 'Compare body lotions.'), 'NIVEA 600ml and four more options'),
    (('winter office','office wear','workwear'), [7222947,18512526,10815475], 'WINTER WORKWEAR', ('Cold commute?', 'Style your workday.'), 'Smart layers for busy mornings'),
    (('winter wedding',), [31957369,29245588,19891846], 'WINTER WEDDING', ('Outdoor sangeet?', 'Bring the right layer.'), 'Sharara, Anarkali or a shawl'),
    (('christmas and new year',), [28917076,8989483,8368060,14271734], 'HOLIDAY PARTY', ('Sequins or jumpsuit?', 'Pick for the venue.'), 'Five options for lunch or countdown'),
    (('fleece-lined leggings',), [19980514,7682033,19243461,10820153], 'WINTER LAYERS', ('Opaque or sheer-look?', 'Check the lining.'), 'Five leggings and stockings'),
    (('winter','jacket','coat','cardigan','hoodie','sweater'), [19980514,7682033,19243461,10820153,19441391,7155919], 'WINTER STYLE', ('Cold weather.', 'Better outfits.'), 'Find layers that work for you'),
    (('wedding','saree','ethnic','lehenga'), [31957369,29245588,19891846], 'OCCASION STYLE', ('Wedding invite?', 'Find your look.'), 'Elegant outfit inspiration'),
    (('gift',), [28482018,15168939,29611533], 'BEAUTY GIFT GUIDE', ('Gifting made', 'a little easier.'), 'Thoughtful beauty ideas'),
    (('hair','scalp','shampoo','dandruff'), [8468017,8468166,8467970], 'HAIR CARE', ('A better hair day', 'starts here.'), 'Small changes for your routine'),
    (('sunscreen','spf'), [16378484,26793146], 'SUN CARE', ('Sunscreen?', 'Make it a habit.'), 'Know what to check before buying'),
    (('lip',), [17907224,8558526,28528667], 'LIP CARE', ('Dry lips again?', 'Keep care simple.'), 'Everyday lip-care essentials'),
    (('skin','serum','beauty','moistur','oily','routine'), [8101520,6167442,8102135,8015466,7691110,6167446], 'SKINCARE EDIT', ('Less guesswork.', 'Smarter skincare.'), 'Compare products for your needs'),
    (('fashion','outfit','blazer','dress','wear','style'), [28917076,8989483,8368060,14271734], 'STYLE EDIT', ('What to wear?', 'Find your inspiration.'), 'Practical style ideas'),
]

def topic(title):
    for keys, ids, label, headline, tip in TOPICS:
        if any(key in title.lower() for key in keys):
            return ids,label,headline,tip
    raise ValueError('No relevant licensed photo category for article')

def render(title,path,platform,detail=''):
    ids,label,headline,tip=topic(title)
    seed=int(hashlib.sha256((title+platform+datetime.date.today().isoformat()).encode()).hexdigest()[:8],16)
    ids=ids[seed%len(ids):]+ids[:seed%len(ids)]
    photo=None
    for asset in ids:
        try:
            url=f'https://images.pexels.com/photos/{asset}/pexels-photo-{asset}.jpeg?auto=compress&cs=tinysrgb&w=1600'
            r=requests.get(url,timeout=18)
            r.raise_for_status()
            with Image.open(BytesIO(r.content)) as original:
                original.load()
                if min(original.size)<600: continue
                photo=ImageOps.exif_transpose(original).convert('RGB')
                break
        except (requests.RequestException,OSError,ValueError): continue
    if photo is None:
        raise RuntimeError('No licensed photo downloaded; do not publish placeholder')
    bg,ink,accent=[('#F8EEE7','#292227','#85254F'),('#F3F0E9','#23332E','#365D4C'),('#F5E9DC','#382B25','#985436')][seed%3]
    im=Image.new('RGB',(1080,1350),bg)
    d=ImageDraw.Draw(im)
    def font(n,bold=True,serif=False):
        name=('DejaVuSerif' if serif else 'DejaVuSans')+('-Bold' if bold else '')+'.ttf'
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/'+name,n)
    def line(t,xy,n,c=ink,serif=False,bold=True,anchor='mt',limit=940):
        while d.textlength(t,font=font(n,bold,serif))>limit and n>20: n-=2
        d.text(xy,t,font=font(n,bold,serif),fill=c,anchor=anchor)
    d.rectangle((0,0,1080,88),fill=accent)
    line('SKINANDSHADE  /  '+label,(540,30),29,'white')
    line(headline[0],(540,122),70,serif=True)
    line(headline[1],(540,215),64,accent,serif=True)
    # Photography is the hero, not a generic illustration.
    cropped=ImageOps.fit(photo,(972,760),method=Image.Resampling.LANCZOS,centering=(0.5,0.38))
    im.paste(cropped,(54,310))
    d.rectangle((54,1030,1026,1070),fill=ink)
    line('EDITORIAL INSPIRATION • NOT A PRODUCT PHOTO',(540,1040),22,'white')
    line(tip,(540,1094),38)
    d.rounded_rectangle((85,1170,995,1241),radius=18,fill=accent)
    line('EXPLORE THE GUIDE • LINK IN BIO' if platform=='instagram' else 'READ THE GUIDE IN THE POST',(540,1190),31,'white')
    line('skinandshade.shop',(540,1262),46,accent)
    im.save(path,'JPEG',quality=92,optimize=True)
    print('Editorial photo source: https://www.pexels.com/photo/'+str(asset)+'/')
    return str(asset)
