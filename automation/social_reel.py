"""Create an original narrated 9:16 shopping-guide Reel; no paid services."""
import hashlib, json, pathlib, subprocess, tempfile, textwrap
from io import BytesIO
import requests
from PIL import Image, ImageDraw, ImageFont, ImageOps
from automation.social_creative import topic

TIPS = {
    'WINTER BODY CARE': ('Compare texture and ingredients.', 'Check cost per 100 ml.'),
    'WINTER WORKWEAR': ('Choose removable layers.', 'Check fit over your sweater.'),
    'WINTER STYLE': ('Check lining and warmth.', 'Leave room for a base layer.'),
    'OCCASION STYLE': ('Dress for the venue and weather.', 'Choose comfortable footwear.'),
    'BEAUTY GIFT GUIDE': ('Consider the recipient’s routine.', 'Check pack sizes and ingredients.'),
    'HAIR CARE': ('Check your scalp and hair needs.', 'Read the directions before buying.'),
    'SUN CARE': ('Compare SPF and UVA protection.', 'Follow reapplication directions.'),
    'LIP CARE': ('Look for a simple lip balm.', 'Avoid ingredients that irritate you.'),
    'SKINCARE EDIT': ('Match products to your skin needs.', 'Check ingredients and directions.'),
    'STYLE EDIT': ('Choose pieces you can layer.', 'Check fit and fabric before buying.'),
}
def render_reel(title, path, platform, slot):
    ids,label,headline,_ = topic(title)
    tips=TIPS[label]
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
    if len(photos)<2: raise RuntimeError('Need at least two relevant editorial photos; no placeholder')
    path=pathlib.Path(path).resolve()
    path.parent.mkdir(parents=True,exist_ok=True)
    def font(size,bold=True):
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
    def text(d, words, y, size=60, color='white', width=850):
        f=font(size)
        lines=[]
        line=''
        for word in words.split():
            test=(line+' '+word).strip()
            if line and d.textlength(test,font=f)>width:
                lines.append(line); line=word
            else: line=test
        if line: lines.append(line)
        for i,l in enumerate(lines):
            d.text((540,y+i*int(size*1.25)),l,font=f,fill=color,anchor='mt')
    hooks=(' '.join(headline), '2 things to check', 'Read the full guide')
    bodies=(title, ' • '.join(tips), 'Link in bio' if platform=='instagram' else 'Visit our website')
    narration=[' '.join(headline), ' '.join(tips), 'Explore the full guide at Skin and Shade dot shop.']
    with tempfile.TemporaryDirectory() as td:
        root=pathlib.Path(td)
        clips=[]
        for i in range(3):
            asset,photo=photos[i%len(photos)]
            canvas=Image.new('RGB',(1080,1920),'#F8EEE7')
            d=ImageDraw.Draw(canvas)
            d.rectangle((0,0,1080,450),fill='#85254F')
            text(d,'SKINANDSHADE / '+label,125,34)
            text(d,hooks[i],220,68)
            canvas.paste(ImageOps.fit(photo,(1080,860),method=Image.Resampling.LANCZOS,centering=(.5,.4)),(0,450))
            d=ImageDraw.Draw(canvas)
            text(d,bodies[i],1360,47,'#292227')
            text(d,'skinandshade.shop',1580,54,'#85254F')
            text(d,'Editorial inspiration • Affiliate links on website',1685,25,'#292227')
            still=root/f'scene{i}.jpg'; canvas.save(still,quality=94)
            wav=root/f'voice{i}.wav'
            subprocess.run(['espeak-ng','-v','en','-s','145','-w',str(wav),narration[i]],check=True)
            clip=root/f'scene{i}.mp4'
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(still),'-i',str(wav),'-vf',"scale=2160:3840,zoompan=z='1+0.035*on/239':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=240:s=1080x1920:fps=30,format=yuv420p",'-af','apad','-t','8','-c:v','libx264','-preset','veryfast','-crf','23','-threads','2','-c:a','aac','-ar','48000','-ac','2','-b:a','128k','-movflags','+faststart',str(clip)],check=True)
            clips.append(clip)
        manifest=root/'concat.txt'
        manifest.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-c','copy','-movflags','+faststart',str(path)],check=True)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))
    video=next(s for s in info['streams'] if s['codec_type']=='video')
    audio=next(s for s in info['streams'] if s['codec_type']=='audio')
    if (video['width'],video['height'],video['codec_name'],audio['codec_name'])!=(1080,1920,'h264','aac') or not 23<=float(info['format']['duration'])<=25 or path.stat().st_size>40_000_000:
        raise RuntimeError('Reel technical validation failed')
    sources=['https://www.pexels.com/photo/'+str(a)+'/' for a,_ in photos]
    print('Reel validated: 1080x1920, H264/AAC, 24 seconds; sources:',sources)
    return sources
