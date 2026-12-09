from PIL import Image, ImageDraw, ImageFont
import hashlib, re, textwrap

def render(title, path, platform, detail=''):
    seed=int(hashlib.sha256(title.encode()).hexdigest()[:8],16)
    bg,ink,accent=[('#F8EDE5','#30242B','#85254F'),('#F2EEE4','#303C36','#365D4C'),('#F3E8D8','#332822','#93532F')][seed%3]
    im=Image.new('RGB',(1080,1350),bg)
    d=ImageDraw.Draw(im)
    def font(n,bold=True):
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
    def center(t,y,n,c=ink,bold=True):
        while d.textlength(t,font=font(n,bold))>940 and n>20: n-=2
        d.text((540,y),t,font=font(n,bold),fill=c,anchor='mt')
    t=title.lower()
    if any(x in t for x in ('jacket','coat','winter','fleece','sweater','cardigan','hoodie')):
        headline=['Cold mornings?','Layer smarter.'] if seed%2 else ['Buying winter wear?','Check these details.']
        tip='Fit • warmth • easy layering'
        shape='coat'
    elif any(x in t for x in ('beauty','skin','makeup','moistur','sunscreen','serum','gift','hair','fragrance')):
        headline=['Before you buy','your beauty essentials'] if seed%2 else ['Build a smarter','beauty routine']
        tip='Compare ingredients and suitability'
        shape='beauty'
    else:
        headline=['Getting dressed?','Make every layer count.']
        tip='Consider fit, comfort and versatility'
        shape='fashion'
    d.rectangle((0,0,1080,115),fill=accent)
    center('SKINANDSHADE   /   THE SHOPPING EDIT',39,32,'white')
    center(headline[0],156,70)
    center(headline[1],247,62,accent)
    d.ellipse((246,342,834,930),fill='white')
    # Original editorial illustration, not a depiction of a named product.
    if shape=='coat':
        d.polygon([(427,418),(346,450),(235,721),(326,757),(389,606),(366,888),(714,888),(691,606),(754,757),(845,721),(734,450),(653,418),(540,460)],fill=accent)
        d.polygon([(427,418),(540,460),(475,550),(410,470)],fill='#C7A68C')
        d.polygon([(653,418),(540,460),(605,550),(670,470)],fill='#C7A68C')
        d.line((540,460,540,888),fill='#EBD9C8',width=8)
        for y in (580,655,730,805): d.ellipse((553,y,568,y+15),fill='#EBD9C8')
        d.line((400,730,477,690),fill='#EBD9C8',width=7)
        d.line((680,730,603,690),fill='#EBD9C8',width=7)
    elif shape=='beauty':
        d.rounded_rectangle((328,510,512,853),radius=36,fill=accent)
        d.rectangle((374,453,466,530),fill=ink)
        d.rectangle((351,649,489,752),fill='#F3DECF')
        d.rounded_rectangle((548,635,777,850),radius=42,fill='#C7A68C')
        d.rounded_rectangle((532,601,793,659),radius=16,fill=ink)
        d.rounded_rectangle((571,708,754,790),radius=12,fill='white')
        d.line((665,450,665,555),fill=accent,width=12)
        d.ellipse((638,426,692,480),fill=accent)
    else:
        d.polygon([(465,422),(390,448),(308,570),(386,615),(417,564),(417,683),(663,683),(663,564),(694,615),(772,570),(690,448),(615,422),(540,485)],fill=accent)
        d.polygon([(415,697),(665,697),(707,899),(373,899)],fill='#C7A68C')
        d.line((419,716,661,716),fill=ink,width=7)
    center('STYLE ILLUSTRATION',948,22,accent,False)
    clean=re.sub(r'\s*\([A-Z0-9-]{4,}\)\s*',' ',title).strip()
    lines=textwrap.wrap(clean,width=38)
    for i,line in enumerate(lines[:2]): center(line+('…' if i==1 and len(lines)>2 else ''),988+43*i,34,ink)
    center(tip,1090,32,accent)
    d.rounded_rectangle((92,1160,988,1234),radius=22,fill=accent)
    center('EXPLORE • LINK IN BIO' if platform=='instagram' else 'READ THE GUIDE IN THE POST',1182,32,'white')
    center('skinandshade.shop',1260,44,accent)
    im.save(path,'JPEG',quality=92)
