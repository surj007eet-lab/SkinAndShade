"""Product-first six-scene animated IG / Facebook Reel, with no stock fallback."""
import json, pathlib, subprocess, tempfile
from automation.product_assets import select_photos
from automation.product_layout import reel_frame
from automation.campaign_tracks import planned_slug, planned_track, hook_for

CREATIVE_VERSION = 'product-first-motion-v4'
DURATION = (3.4,3.4,3.4,3.2,3.2,3.4)

def render_reel(title, path, platform, slot, slug=None, *, photos=None):
    day=slot[:10]
    if slug != planned_slug(day,slot,platform):
        raise RuntimeError("Guide does not match dated track")
    track=planned_track(day,slot,platform)
    photos=photos if photos is not None else select_photos(slug,platform,slot)
    if len(photos)!=3 or len({p.asin for p in photos})!=3 or len({p.fingerprint for p in photos})!=3:
        raise RuntimeError("Need three distinct product photos")
    hook=hook_for(day,slot,platform)
    # Each actual product is shown once, fully visible. The other scenes add
    # practical decision cues; no stock models, no repeated product backgrounds.
    if platform=='facebook':
        heads=(hook,"Another option","Compare this pick","Before ordering","Make it work for you","See the full guide")
    else:
        heads=(hook,"Pick 2","Pick 3","Check before you buy","Choose for your plans","Want the details?")
    tip1="Check fit, fabric or pack details."
    tip2="Check availability and delivery for your PIN code."
    scenes=[(heads[0],"Compare the full guide",photos[0]),
            (heads[1],"See fit or pack details",photos[1]),
            (heads[2],"Compare before choosing",photos[2]),
            (heads[3],tip1,None),(heads[4],tip2,None),
            (heads[5],"LINK IN BIO" if platform=="instagram" else "READ THE SHOPPING GUIDE",None)]
    path=pathlib.Path(path).resolve();path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        root=pathlib.Path(td); clips=[]
        for i,(head,sub,p) in enumerate(scenes):
            base,box=reel_frame(track,platform,head,sub,i,p)
            bg=root/f'base{i}.png';base.save(bg)
            clip=root/f'scene{i}.mp4';duration=DURATION[i]
            command=['ffmpeg','-v','error','-y','-loop','1','-framerate','30','-i',str(bg)]
            if box:
                x,y,img=box; pic=root/f'photo{i}.png';img.save(pic)
                direction=1 if (i%2==0) != (platform=="facebook") else -1
                # All animated offsets remain inside the dedicated product area.
                dx=f"{x}+{direction}*24*exp(-6*t)"
                command+=['-loop','1','-framerate','30','-i',str(pic),'-filter_complex_threads','2',
                          '-filter_complex',f"[1:v]format=rgba,fade=t=in:st=0:d=0.28:alpha=1[photo];[0:v][photo]overlay=x='{dx}':y={y}:shortest=1,fade=t=in:st=0:d=0.15,fade=t=out:st={duration-.15}:d=0.15,format=yuv420p[v]",'-map','[v]']
            else:
                # Animated reveal on the decision/CTA frames, with no photo reuse.
                command+=['-vf',f"fade=t=in:st=0:d=0.20,fade=t=out:st={duration-.15}:d=0.15,format=yuv420p"]
            command+=['-an','-t',str(duration),'-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2',str(clip)]
            subprocess.run(command,check=True);clips.append(clip)
        manifest=root/'concat.txt';manifest.write_text(''.join("file '"+str(c)+"'\n" for c in clips))
        subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(manifest),'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-map','0:v:0','-map','1:a:0','-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-level:v','4.1','-preset','veryfast','-crf','23','-threads','2','-r','30','-g','60','-c:a','aac','-b:a','96k','-shortest','-movflags','+faststart',str(path)],check=True)
    info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],text=True))
    video=next(s for s in info['streams'] if s['codec_type']=='video');audio=next(s for s in info['streams'] if s['codec_type']=='audio')
    if (video['width'],video['height'],video['codec_name'],audio['codec_name'])!=(1080,1920,'h264','aac') or video.get('pix_fmt')!='yuv420p' or not 19<=float(info['format']['duration'])<=22 or path.stat().st_size>40_000_000:
        raise RuntimeError('Reel technical validation failed')
    volume=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-vn','-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True).stderr
    if not any(x in volume for x in ('max_volume: -91.0 dB','max_volume: -inf dB')): raise RuntimeError('Silent audio validation failed')
    print('Reel validated:',CREATIVE_VERSION,track,'three distinct full product photos; six scenes; silent AAC')
    return [p.source for p in photos]
