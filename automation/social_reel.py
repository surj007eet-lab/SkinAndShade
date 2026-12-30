"""Product-first four-scene animated IG / Facebook Reel, with no stock fallback."""
import base64, hashlib, json, pathlib, re, subprocess, tempfile
from automation.product_assets import select_photos
from automation.product_layout import reel_frame, editorial_font
from PIL import Image, ImageDraw
from automation.campaign_tracks import planned_slug, planned_track, hook_for

CREATIVE_VERSION = 'editorial-product-motion-v6-music'
# Source: original instrumental from the 17-second preview approved 25 Dec 2026.
# Same musical content and timing, AAC mono at 64 kbps for portable storage.
AUDIO_VERSION = 'approved-original-occasion-2026-12-25'
AUDIO_SHA256 = 'c4e0ca616c591175c48c72fc47f1a33dc9c53961e8037772cf9cd461698caef1'
AUDIO_ASSET = pathlib.Path(__file__).with_name('approved-occasion-instrumental.m4a.b64')
DURATION = (4.2,4.2,4.2,4.4)
# Production website-first Reels are accompanied by an upfront caption.
# An on-video label is reserved for standalone content that requires it.
DISCLOSURE_SECONDS = max(3, sum(DURATION)/3)
DISCLOSURE_BOX = (104, 205, 256, 38)
REEL_CTA = "Follow for more finds"

def affiliate_badge():
    _, _, w, h = DISCLOSURE_BOX
    im=Image.new("RGBA",(w,h),(0,0,0,0))
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,w-1,h-1),radius=10,fill="#202020")
    d.text((w/2,h/2),"AFFILIATE",font=editorial_font(28),fill="#FFFFFF",anchor="mm")
    return im

def render_reel(title, path, platform, slot, slug=None, *, photos=None, visual_disclosure=False):
    day=slot[:10]
    if slug != planned_slug(day,slot,platform):
        raise RuntimeError("Guide does not match dated track")
    track=planned_track(day,slot,platform)
    photos=photos if photos is not None else select_photos(slug,platform,slot)
    if len(photos)!=3 or len({p.asin for p in photos})!=3 or len({p.fingerprint for p in photos})!=3:
        raise RuntimeError("Need three distinct product photos")
    from automation.reel_editorial import copy_for_photo
    hook=hook_for(day,slot,platform)
    scenes=[]
    for i,p in enumerate(photos):
        label,headline,cue=copy_for_photo(p.asin)
        # First frame states the relevant campaign and a product-specific hook
        # is still in its separate supporting line; subsequent hooks differ.
        if i==0:
            headline=hook if platform=="instagram" else headline
        if platform=="facebook" and i==0:
            cue=hook
        scenes.append((headline,cue,p,label,()))
    tips=("Compare fit, fabric or pack details.","Choose for your plans and routine.","Check availability and delivery.") 
    scenes.append((REEL_CTA, "LINK IN BIO" if platform=="instagram" else "EXPLORE THE GUIDE",None,"",tips))
    path=pathlib.Path(path).resolve();path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        root=pathlib.Path(td); clips=[]
        for i,(head,sub,p,label,tips) in enumerate(scenes):
            base,box=reel_frame(track,platform,head,sub,i,p,label=label,cta_lines=tips)
            bg=root/f'base{i}.png';base.save(bg)
            clip=root/f'scene{i}.mp4';duration=DURATION[i]
            command=['ffmpeg','-v','error','-y','-loop','1','-framerate','30','-i',str(bg)]
            if box:
                x,y,img=box; pic=root/f'photo{i}.png';img.save(pic)
                direction=1 if (i%2==0) != (platform=="facebook") else -1
                # All animated offsets remain inside the dedicated product area.
                dx=f"{x}+{direction}*16*exp(-6*t)"
                command+=['-loop','1','-framerate','30','-i',str(pic),'-filter_complex_threads','2',
                          '-filter_complex',f"[1:v]format=rgba,fade=t=in:st=0:d=0.28:alpha=1[photo];[0:v][photo]overlay=x='{dx}':y={y}:shortest=1,fade=t=in:st=0:d=0.15,fade=t=out:st={duration-.15}:d=0.15,format=yuv420p[v]",'-map','[v]']
            else:
                # Animated reveal on the decision/CTA frames, with no photo reuse.
                command+=['-vf',f"fade=t=in:st=0:d=0.20,fade=t=out:st={duration-.15}:d=0.15,format=yuv420p"]
            command+=['-an','-t',str(duration),'-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2',str(clip)]
            subprocess.run(command,check=True);clips.append(clip)
        music=root/'approved-instrumental.m4a'
        audio_bytes=base64.b64decode(AUDIO_ASSET.read_text())
        if hashlib.sha256(audio_bytes).hexdigest()!=AUDIO_SHA256:
            raise RuntimeError('Approved instrumental checksum mismatch')
        music.write_bytes(audio_bytes)

        manifest=root/'concat.txt';manifest.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
        command=['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-i',str(music)]
        if visual_disclosure:
            badge=root/'affiliate.png';affiliate_badge().save(badge)
            command+=['-i',str(badge),'-filter_complex',f"[0:v][2:v]overlay={DISCLOSURE_BOX[0]}:{DISCLOSURE_BOX[1]}:enable='lt(t,{DISCLOSURE_SECONDS})'[v]",'-map','[v]']
        else:
            command+=['-map','0:v:0']
        command+=['-map','1:a:0','-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2','-r','30','-g','60','-c:a','aac','-ar','48000','-ac','2','-b:a','96k','-af','apad','-shortest','-movflags','+faststart',str(path)]
        subprocess.run(command,check=True)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))
    video=next(s for s in info['streams'] if s['codec_type']=='video');audio=next(s for s in info['streams'] if s['codec_type']=='audio')
    if (video['width'],video['height'],video['codec_name'],audio['codec_name'])!=(1080,1920,'h264','aac') or video.get('pix_fmt')!='yuv420p' or not 16<=float(info['format']['duration'])<=18 or path.stat().st_size>40_000_000:
        raise RuntimeError('Reel technical validation failed')
    volume=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-vn','-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True).stderr
    peak=re.search(r'max_volume:\s*(-?\d+(?:\.\d+)?) dB',volume)
    average=re.search(r'mean_volume:\s*(-?\d+(?:\.\d+)?) dB',volume)
    if not peak or not average or not -18 <= float(peak[1]) <= 0 or not -40 <= float(average[1]) <= -8:
        raise RuntimeError('Approved instrumental failed audibility/level validation')
    print('Reel validated:',CREATIVE_VERSION,track,'three distinct full product photos; four scenes; original instrumental AAC; no voiceover',AUDIO_VERSION)
    return [p.source for p in photos]
