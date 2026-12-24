"""SkinAndShade approved six-scene motion-graphic Reels. Silent; no speech."""
import hashlib, json, pathlib, subprocess, tempfile
from io import BytesIO
import requests
from PIL import Image, ImageDraw, ImageFont, ImageOps
from automation.social_creative import topic
from automation.linkedin_creative import COPY, copy_for, holiday_detail

CREATIVE_VERSION = 'six-scene-motion-v3'
TIPS = {
    'HOLIDAY PARTY': ('Dress for the venue and weather.', 'Check fit and delivery before buying.'),
    'WINTER BODY CARE': ('Compare texture and ingredients.', 'Check cost per 100 ml.'),
    'WINTER WORKWEAR': ('Choose removable layers.', 'Check fit over your sweater.'),
    'WINTER WEDDING': ('Dress for the function and venue.', 'Bring a layer for outdoor events.'),
    'WINTER LAYERS': ('Compare opaque fleece and sheer-look styles.', 'Check the lining and foot coverage.'),
    'WINTER STYLE': ('Check lining and warmth.', 'Leave room for a base layer.'),
    'OCCASION STYLE': ('Dress for the venue and weather.', 'Choose comfortable footwear.'),
    'BEAUTY GIFT GUIDE': ('Consider her everyday routine.', 'Check pack sizes and ingredients.'),
    'HAIR CARE': ('Check your scalp and hair needs.', 'Read the directions before buying.'),
    'SUN CARE': ('Compare SPF and UVA protection.', 'Follow reapplication directions.'),
    'LIP CARE': ('Look for a simple lip balm.', 'Avoid ingredients that irritate you.'),
    'SKINCARE EDIT': ('Match products to your skin needs.', 'Check ingredients and directions.'),
    'STYLE EDIT': ('Choose pieces that work together.', 'Check fit and fabric before buying.'),
}
# Article-specific details and value frames; only claims supported by the guides.
DETAIL = {
    'winter-travel-accessories-for-women-india': ('Evolon Deals hat, neck warmer & gloves', 'Dhiranjan muffler and Supersox socks', 'Compare 5 winter travel picks', 'RR DESIGN earmuffs or SWI LABEL shawl?'),
    'fleece-lined-winter-leggings-stockings-for-women-india': ('Opaque fleece or sheer-look?', 'Check lining and toe coverage', 'Compare 5 winter picks', 'Check fit and shade before ordering'),
    'christmas-new-year-party-outfits-for-women-india': ('Style a dress you already own', 'Check layers, fit and delivery', 'Compare 5 festive party looks', 'SERA shimmer or Vaararo jumpsuit?'),
    'best-face-moisturizers-for-dry-skin-winter-india': ('Cream or gel? Compare textures', 'Check ingredients and pack size', '6 face moisturizers to compare', 'Cetaphil, CeraVe, Dot & Key & more'),
    'best-thermal-wear-for-women-india': ('Compare sleeve length', 'Top or complete set?', 'Compare 6 thermal options', 'Jockey, Lux, Bodycare & more'),
    'best-winter-jackets-for-women-india': ('Check lining & warmth', 'Leave room for layers', 'Compare 8 jacket ideas', 'Puffer, fleece, long coat & more'),
    '16-winter-jackets-coats-for-women': ('Check lining & warmth', 'Check fit over your sweater', 'Compare 16 winter styles', 'Puffer, quilted & trench coats'),
    'winter-office-outfits-for-women-india': ('ROCKSY, TrendArco & Symbol blazers', 'Ladywillington & Pivl cardigans', '8 new workwear finds', 'FYLTR, GREENVERSE & Kvetoo'),
    'affordable-winter-outfits-for-women-in-india': ('Dress for your local winter', 'Choose versatile layers', 'Explore 8 outfit ideas', 'Sweaters, cardigans & co-ords'),
    'best-body-lotions-for-dry-skin-in-winter-india': ('Compare texture & ingredients', 'Check cost per 100 ml', 'Compare 5 body lotions', 'NIVEA, Vaseline & more'),
    'budget-serums-that-actually-work': ('Start with your skincare goal', 'Compare the actual formula', 'Compare serum options', 'Vitamin C or niacinamide?'),
    'dandruff-or-dry-scalp': ('Flakes can have different causes', 'Read the shampoo directions', 'Compare shampoo options', 'Check active ingredients & intended use'),
    'elegant-wedding-guest-outfits': ('Dress for the function', 'Check comfort & fit', 'Explore 7 wedding looks', 'Traditional & contemporary ideas'),
    'affordable-beauty-gift-sets-for-women': ('Choose for her everyday routine', 'Check contents, scent and delivery', '6 festive beauty gift ideas', 'Bryan & Candy or Engage fragrance?'),
    'simple-skincare-routine-under-1000': ('Prioritise basic skincare', 'Keep sunscreen in your budget', 'Plan a ₹1,000 shopping target', 'Cleanser, moisturiser & sunscreen'),
    'frizzy-hair-after-washing': ('Avoid rough towel rubbing', 'Check conditioner directions', 'Explore gentler hair care', 'Drying, conditioning & serum'),
    'dry-skin-simple-moisturising-routine': ('Choose gentle cleansing', 'Moisturise slightly damp skin', 'Simplify your dry-skin routine', 'Compare moisturiser options'),
    'oily-skin-simple-routine': ('Avoid harsh scrubbing', 'Choose a gentle cleanser', 'Simplify your skincare routine', 'Cleanser, moisturiser & sunscreen'),
    'dry-lips-everyday-care': ('Avoid licking or picking lips', 'Choose a balm you tolerate', 'Explore everyday lip care', 'Simple habits & balm options'),
    'simple-sunscreen-habit': ('Check broad-spectrum protection', 'Keep it with morning essentials', 'Build a sunscreen habit', 'Protection labels & daily routines'),
    'sunscreen-101-india': ('Check SPF and UVA protection', 'Follow reapplication directions', 'Compare sunscreen formats', 'SPF, PA & application'),
    'winter-layering-without-bulk': ('Dress for your actual weather', 'Use removable layers', 'Layer without extra bulk', 'Base layer, knit & outerwear'),
    'what-to-wear-to-a-job-interview': ('Check the workplace dress code', 'Sit and move in your outfit', 'Explore interview outfits', 'Comfortable, polished looks'),
    'what-to-wear-to-an-indian-wedding': ('Check the function and venue', 'Choose comfortable clothing', 'Explore wedding outfit ideas', 'Daytime & evening looks'),
    'building-a-versatile-everyday-wardrobe': ('Start with basics you wear', 'Check which pieces match', 'Build a versatile wardrobe', 'More looks from fewer pieces'),
    'choosing-fabrics-for-indian-summers': ('Read the fibre label', 'Check thickness and lining', 'Compare summer fabrics', 'Cotton, linen & blends'),
}
def render_reel(title, path, platform, slot, slug=None):
    # The face moisturizer guide is winter skincare, not winter clothing.
    photo_topic = 'dry skin face moisturizers' if slug == 'best-face-moisturizers-for-dry-skin-winter-india' else title
    ids,label,headline,_=topic(photo_topic)
    seed=int(hashlib.sha256((title+platform+slot).encode()).hexdigest()[:8],16)
    ids=ids[seed%len(ids):]+ids[:seed%len(ids)]
    photos=[]
    for asset in ids:
        try:
            r=requests.get(f'https://images.pexels.com/photos/{asset}/pexels-photo-{asset}.jpeg?auto=compress&cs=tinysrgb&w=1600',timeout=15)
            r.raise_for_status()
            with Image.open(BytesIO(r.content)) as im:
                im.load()
                if min(im.size)<600: continue
                photos.append((asset,ImageOps.exif_transpose(im).convert('RGB')))
            if len(photos)==3: break
        except (requests.RequestException,OSError,ValueError): continue
    if len(photos)<2: raise RuntimeError('Need two relevant editorial photos; no placeholder')
    if slug and slug in COPY:
        hook,subhook,_,cta,_=copy_for(slug, slot)
    else:
        hook,subhook='Before you buy: '+title.split(':')[0], 'Check these 2 things first'
        cta='Explore the full guide'
    festive_detail=holiday_detail(slug, slot)
    first,second,value,compare=festive_detail or (DETAIL[slug] if slug in DETAIL else (*TIPS[label],'Compare your options','See what to check before buying'))
    if slug=='best-winter-jackets-for-women-india' and not festive_detail:
        hook,subhook='Buying a winter jacket?', 'Check these 2 things first'
    scenes=[
        (hook,subhook,'',3.2),
        (first,'Choose for your actual needs.','1',3.4),
        (second,'Check before you buy.','2',3.4),
        (value,'Find the options in our guide.','',3.2),
        (compare,'Compare before spending.','',3.2),
        ('Read the full guide','LINK IN BIO' if platform=='instagram' else 'VISIT OUR WEBSITE','',3.6),
    ]
    path=pathlib.Path(path).resolve(); path.parent.mkdir(parents=True,exist_ok=True)
    W,H=1080,1920
    cream,ink,accent='#FFF2E5','#392128','#85254F'
    def font(n,bold=True):
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
    def wrapped(draw,txt,rect,size,color,bold=True):
        x,y,w,h=rect
        while size>=25:
            f=font(size,bold); lines=[]; line=''
            for word in txt.split():
                test=(line+' '+word).strip()
                if line and draw.textlength(test,font=f)>w: lines.append(line);line=word
                else: line=test
            if line: lines.append(line)
            step=int(size*1.19)
            if len(lines)*step<=h and all(draw.textlength(l,font=f)<=w for l in lines): break
            size-=2
        else: raise RuntimeError('Text does not fit safe area')
        for i,l in enumerate(lines):
            draw.text((x+w/2,y+i*step),l,font=f,fill=color,anchor='mt')
    with tempfile.TemporaryDirectory() as td:
        root=pathlib.Path(td); clips=[]
        for i,(head,sub,number,duration) in enumerate(scenes):
            photo=photos[i%len(photos)][1]
            # Full-height photographic background; comparison scene uses a moving collage.
            bg=ImageOps.fit(photo,(W,H),method=Image.Resampling.LANCZOS,centering=(.5,.43))
            if i==3:
                bg=Image.new('RGB',(W,H),cream)
                for j,(_,p) in enumerate(photos):
                    left=j*(W//len(photos)); right=(j+1)*W//len(photos)
                    bg.paste(ImageOps.fit(p,(right-left-8,H),method=Image.Resampling.LANCZOS),(left,0))
            bgfile=root/f'bg{i}.jpg';bg.save(bgfile,quality=94)
            # Transparent, independently animated typography, badges and CTA.
            layer=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(layer)
            d.rounded_rectangle((48,235,932,815),radius=44,fill=cream)
            d.rounded_rectangle((90,260,890,325),radius=24,fill=accent)
            wrapped(d,'SKINANDSHADE / '+label,(110,275,760,42),29,'white')
            hy=365
            if number:
                d.ellipse((112,350,220,458),fill=accent)
                d.text((166,402),number,font=font(62),fill='white',anchor='mm')
                hy=475
            wrapped(d,head,(100,hy,780,205 if number else 260),76,ink)
            d.rounded_rectangle((94,700,886,790),radius=25,fill=accent)
            wrapped(d,sub,(115,716,750,67),40,'white')
            # UI-safe brand/CTA, above the platform caption and navigation.
            d.rounded_rectangle((90,1270,890,1450),radius=35,fill=cream)
            wrapped(d,'skinandshade.shop',(115,1290,750,65),52,accent)
            wrapped(d,('Link in bio' if platform=='instagram' else 'Read our guide') if i==5 else 'Editorial inspiration',(115,1365,750,55),35,ink)
            for j in range(6):
                d.rounded_rectangle((120+j*120,1480,222+j*120,1492),radius=6,fill=accent if j<=i else '#D5B6B7')
            layerfile=root/f'layer{i}.png';layer.save(layerfile)
            clip=root/f'scene{i}.mp4'
            frames=round(duration*30)
            # Photo pans/zooms independently of the text. Text card slides in,
            # eases to rest, then fades out; scene edges fade smoothly.
            direction=1 if i%2==0 else -1
            zoom=f"scale=2160:3840,zoompan=z='1.04+0.12*on/{frames}':x='iw/2-iw/zoom/2+{direction}*20*sin(on/{frames}*PI)':y='ih/2-ih/zoom/2':d={frames}:s=1080x1920:fps=30,setsar=1"
            filters=(f"[0:v]{zoom}[bg];[1:v]format=rgba,fade=t=in:st=0:d=0.24:alpha=1,fade=t=out:st={duration-.22}:d=0.22:alpha=1[card];"
                     f"[bg][card]overlay=x='if(lt(t,0.42),{direction}*170*pow(1-t/0.42,3),0)':y='if(lt(t,0.42),45*pow(1-t/0.42,3),0)':shortest=1,"
                     f"fade=t=in:st=0:d=0.14,fade=t=out:st={duration-.14}:d=0.14,format=yuv420p[v]")
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(bgfile),'-loop','1','-framerate','30','-i',str(layerfile),'-filter_complex_threads','2','-filter_complex',filters,'-map','[v]','-an','-t',str(duration),'-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2',str(clip)],check=True)
            clips.append(clip)
        manifest=root/'concat.txt';manifest.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
        # A silent AAC track provides compatibility without narration or music.
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-map','0:v:0','-map','1:a:0','-vf','scale=in_range=auto:out_range=tv,format=yuv420p','-c:v','libx264','-pix_fmt','yuv420p','-color_range','tv','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2','-r','30','-g','60','-c:a','aac','-b:a','96k','-shortest','-movflags','+faststart',str(path)],check=True)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))
    video=next(s for s in info['streams'] if s['codec_type']=='video')
    audio=next(s for s in info['streams'] if s['codec_type']=='audio')
    if (video['width'],video['height'],video['codec_name'],audio['codec_name'])!=(1080,1920,'h264','aac') or video.get('pix_fmt')!='yuv420p' or not 19<=float(info['format']['duration'])<=22 or path.stat().st_size>40_000_000:
        raise RuntimeError('Reel technical validation failed')
    volume=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-vn','-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True).stderr
    if not any(x in volume for x in ('max_volume: -91.0 dB','max_volume: -inf dB')):
        raise RuntimeError('Silent audio validation failed')
    sources=['https://www.pexels.com/photo/'+str(a)+'/' for a,_ in photos]
    print('Reel validated:',CREATIVE_VERSION,'six animated scenes; 1080x1920; silent AAC; sources:',sources)
    return sources
