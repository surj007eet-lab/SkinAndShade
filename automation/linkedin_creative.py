"""Article-specific LinkedIn hooks, truthful value propositions and tracked CTAs."""
import hashlib, pathlib, textwrap
from io import BytesIO
import requests
from PIL import Image, ImageDraw, ImageFont, ImageOps
from automation.social_creative import topic

# Each entry is grounded in the corresponding published guide. No claimed testing,
# current prices, discounts or guaranteed results. Unknown articles fail closed.
COPY = {
'winter-cardigans-sweaters-for-women-india': ("Cardigan or pullover this winter?", "Choose the knit you will actually wear.", "Compare four existing cardigan and sweater options for work, kurtas, travel and everyday outfits. Check fabric, fit and layering before ordering; choose the one that fills a gap in your wardrobe.", "Compare 4 winter knitwear picks", "WinterCardigan SweatersForWomen WinterFashion IndiaShopping"),
'winter-travel-accessories-for-women-india': ("Winter trip coming up?", "Pack for the weather, not just the photos.", "Compare the Evolon Deals hat/gloves set, Dhiranjan knitted muffler, Supersox cushioned socks, RR DESIGN earmuffs and SWI LABEL shawl. Choose useful layers for your city or hill-station trip.", "Compare 5 winter travel accessories", "WinterTravel WinterAccessories WomenFashion IndiaTravel"),
'christmas-new-year-party-outfits-for-women-india': ("Party invite? Start with what you own.", "Daytime lunch or midnight countdown?", "Style a familiar dress or trousers first. Compare five options if you need something new, including SERA shimmer, a Vaararo jumpsuit and a Miss Chase daytime dress. Check fit, winter layers and delivery for your PIN code.", "See 5 festive party outfit ideas", "ChristmasStyle NewYearOutfit PartyWear WomenFashionIndia"),
'fleece-lined-winter-leggings-stockings-for-women-india': ("Sheer look or fleece lining?", "Check this before buying winter tights.", "Compare five options including LEBAMI, HSR, London Hills and Kaththai. Check the lining, fit and foot coverage before buying.", "Compare 5 winter leggings and stockings", "WinterFashion ThermalLeggings WomenFashion"),
'best-face-moisturizers-for-dry-skin-winter-india': ('Dry skin again after washing?', 'Cream or gel? Compare 6 moisturizers first.', 'Compare Cetaphil, Dot & Key, CeraVe, NIVEA, Bioderma and Minimalist for winter skincare. Choose a texture that suits your skin and check ingredients and pack size before buying.', 'See the 6 face moisturizer comparisons', 'WinterSkincare DrySkin FaceMoisturizer SkincareIndia'),
'best-thermal-wear-for-women-india': ('Cold commute? Warm office?', 'Start with the right thermal layer.', 'Compare six thermal options from Bodycare, Boldfit, Jockey, Lux Cottswool, Symbol and Celary. Choose sleeve length and coverage for your daily routine.', 'Compare 6 thermal options', 'ThermalWear WinterFashion IndiaShopping'),
'best-body-lotions-for-dry-skin-in-winter-india': ('Buying NIVEA this winter?', 'Compare 5 body lotions first.', 'NIVEA, Vaseline, Parachute and BoroPlus: compare texture, ingredients and cost per 100 ml.', 'See the 5 lotion comparisons', 'WinterSkincare BodyLotion'),
'winter-office-outfits-for-women-india': ('Winter office wear for women', '8 new workwear finds to compare', 'Meeting days: ROCKSY, TrendArco and Symbol Premium blazers. Chilly desks: Ladywillington and Pivl cardigans. Relaxed workdays: FYLTR, GREENVERSE and Kvetoo winter wear. Check fit, fabric and your workplace dress code.', 'Explore the updated office wear guide', 'WinterOfficeWear WomenFashion FormalWear WinterFashion IndiaShopping'),
'best-winter-jackets-for-women-india': ('Puffer, fleece or long coat?', '8 winter picks to compare', 'A stylish jacket is not necessarily warm enough for your commute. Compare lining, fit and everyday use before choosing.', 'Compare the 8 picks', 'WinterJackets WomenFashion'),
'dry-skin-simple-moisturising-routine': ('Skin tight after washing?', 'Change this before buying more skincare', 'Shorter lukewarm showers and gentle cleansing are useful starting points. See when to moisturise and what products to compare.', 'Read the dry-skin routine', 'DrySkin SkincareIndia'),
'oily-skin-simple-routine': ('Oily again by lunchtime?', 'More face washing may not help', 'Aggressive cleansing can irritate skin. Compare gentle cleanser, moisturiser and sunscreen options without making your routine complicated.', 'See the simple routine', 'OilySkin SkincareIndia'),
'frizzy-hair-after-washing': ('Frizzy after every hair wash?', 'Check your towel before your serum', 'Rough towel rubbing can add friction. Explore gentler drying, conditioner and serum choices before buying more hair products.', 'See the hair-care checklist', 'HairCare FrizzyHair'),
'dandruff-or-dry-scalp': ('Dandruff or dry scalp?', "Don't buy the wrong shampoo.", 'White flakes do not always have the same cause. Check intended use, active ingredients and directions; persistent or sore scalp needs professional advice.', 'Compare shampoo options', 'HairCare Dandruff'),
'simple-sunscreen-habit': ('Keep forgetting sunscreen?', 'Make it easier to remember', 'Keep sunscreen with your morning essentials. The guide explains protection labels and practical ways to build a routine.', 'See the sunscreen routine', 'Sunscreen SkincareIndia'),
'dry-lips-everyday-care': ("Tube, stick or SPF balm?", "Pick the format you’ll actually use.", "Compare Himalaya, NIVEA and Vaseline for everyday options, and Minimalist, Sebamed and Neutrogena for SPF-labelled picks.", "Compare 6 winter lip balms", "LipCare WinterSkincare"),
'what-to-wear-to-a-job-interview': ('Interview tomorrow?', 'Test your outfit before buying another', 'Sit, walk and raise your arms in the outfit you plan to wear. Explore simple outfit formulas for different workplaces.', 'Find interview outfit ideas', 'InterviewTips OfficeWear'),
'what-to-wear-to-an-indian-wedding': ('Wedding invitation in hand?', 'Choose the function before the outfit', 'A daytime ceremony and evening reception call for different looks. Check the venue, comfort and fabric before ordering.', 'Find your wedding look', 'WeddingFashion IndianFashion'),
'choosing-fabrics-for-indian-summers': ('Cotton or linen?', 'Read the label before you buy', 'Fabric thickness, lining and fit matter as much as the fibre name. Compare the practical differences for Indian summers.', 'See the fabric checklist', 'IndianFashion SummerStyle'),
'building-a-versatile-everyday-wardrobe': ('Full wardrobe. Nothing to wear?', 'Try this buying test first', 'Start with bottoms you already wear and see which tops work with them. The guide helps you identify what is actually missing.', 'Build a more useful wardrobe', 'Wardrobe WomenFashion'),
'winter-layering-without-bulk': ('Warm without looking bulky?', 'Rethink your winter layers', 'Choose layers you can remove indoors. Check fit over other garments and dress for your actual local weather.', 'Read the layering guide', 'WinterFashion Layering'),
'simple-skincare-routine-under-1000': ('Skincare budget of ₹1,000?', 'What should you buy first?', 'Prioritise cleanser, moisturiser and sunscreen. A serum is optional. The guide uses a budget target, not a guaranteed current price.', 'Plan your skincare budget', 'BudgetSkincare SkincareIndia'),
'sunscreen-101-india': ('SPF 50 on the label?', 'Check UVA protection too', 'SPF alone does not tell you everything about protection. See how to read labels and compare two sunscreen formats.', 'Compare sunscreen labels', 'Sunscreen SkincareIndia'),
'budget-serums-that-actually-work': ('Vitamin C or niacinamide?', 'Compare before spending on serum', 'Choose an ingredient for your actual goal rather than assuming an expensive serum works better. Compare the listings and their limitations.', 'Read the serum comparison', 'FaceSerum BudgetSkincare'),
'elegant-wedding-guest-outfits': ("Outdoor sangeet in December?", "Choose the layer before the outfit.", "Compare a velvet sharara, an embroidered Anarkali and a shawl you can wear again. Seven options for daytime pheras, evening receptions and everything in between.", "See 7 winter wedding looks", "WinterWedding WeddingGuest IndianFashion"),
'affordable-winter-outfits-for-women-in-india': ('Tired of repeating winter outfits?', '8 ideas for your everyday wardrobe', 'Cardigans, sweaters, jackets and knitted co-ords can create different looks for work and weekends. Compare options for your local winter.', 'See 8 winter outfit ideas', 'WinterFashion WomenFashion'),
'affordable-beauty-gift-sets-for-women': ("Need a thoughtful festive gift?", "Choose for her everyday routine.", "Compare six beauty gift ideas for a Christmas, Secret Santa or New Year exchange, including Bryan & Candy bath sets, Engage fragrances and hair-care duos. Check scent preferences, exact contents and delivery before ordering.", "Compare 6 beauty gift ideas", "ChristmasGifts SecretSanta NewYearGifts BeautyGifts ShoppingIndia"),
'16-winter-jackets-coats-for-women': ('One coat for every occasion?', '16 winter styles worth comparing', 'Explore puffers, quilted layers, trench coats and denim jackets for office, party and everyday outfits.', 'Compare 16 winter styles', 'WinterFashion WomenFashion'),
}

# Owner's dated Product Bank campaign. Entries are still subject to the publisher's live URL check.
DEC18_CAMPAIGNS = ("christmas-new-year-party-outfits-for-women-india", "elegant-wedding-guest-outfits", "fleece-lined-winter-leggings-stockings-for-women-india", "dry-lips-everyday-care")

# Sustained holiday programme. Each day has two distinct, article-grounded angles.
# Keep insertion order; LinkedIn/Instagram choose both, Facebook chooses the first.
# Research automation may replace future entries with newly verified seasonal guides.
HOLIDAY_PLAN = {
    "2026-12-25": {
        "affordable-beauty-gift-sets-for-women": {
            "copy": [
                "A thoughtful Christmas gift?",
                "Choose for her routine.",
                "Compare Bryan & Candy bath sets, Engage fragrances and other beauty gift ideas. Check the contents and notes; if same-day delivery is unavailable, choose a gift for the New Year exchange instead.",
                "Compare 6 festive gift ideas",
                "ChristmasGifts BeautyGifts NewYearGifts"
            ],
            "detail": [
                "Choose for her everyday routine",
                "Check scent, contents and delivery",
                "6 festive gift ideas",
                "Bryan & Candy or Engage?"
            ]
        },
        "christmas-new-year-party-outfits-for-women-india": {
            "copy": [
                "Christmas outfit at the last minute?",
                "Start with clothes you own.",
                "Pair a familiar dress or trousers with a festive accessory and a removable layer. Compare five outfit ideas for lunch or dinner; only order if your chosen size arrives when you need it.",
                "See 5 Christmas party outfit ideas",
                "ChristmasStyle ChristmasOutfit WomenFashionIndia"
            ],
            "detail": [
                "Style your own dress first",
                "Add a festive accessory and layer",
                "5 Christmas outfit ideas",
                "Daytime dress or dinner jumpsuit?"
            ]
        }
    },
    "2026-12-26": {
        "fleece-lined-winter-leggings-stockings-for-women-india": {
            "copy": [
                "Party dress in cold weather?",
                "Opaque or sheer-look tights?",
                "Compare five winter tights and leggings for a dress or skirt. Check lining, coverage, shade and fit before choosing for an outdoor New Year party.",
                "Compare 5 winter tights",
                "NewYearOutfit WinterParty FestiveLayers"
            ],
            "detail": [
                "Check warmth and lining",
                "Test coverage with your dress",
                "5 winter tights to compare",
                "Opaque fleece or sheer-look?"
            ]
        },
        "winter-travel-accessories-for-women-india": {
            "copy": [
                "A New Year getaway on the calendar?",
                "Pack for the weather.",
                "Compare five travel accessories, including a knitted muffler, socks, earmuffs and shawl. Choose layers suited to your local weather and the trip, not just the photos.",
                "Compare 5 winter travel accessories",
                "NewYearTravel WinterTravel WinterAccessories"
            ],
            "detail": [
                "Choose layers for the destination",
                "Check sizes and coverage",
                "5 winter travel picks",
                "Muffler, socks, earmuffs or shawl?"
            ]
        }
    },
    "2026-12-27": {
        "christmas-new-year-party-outfits-for-women-india": {
            "copy": [
                "New Year's Eve: dress or jumpsuit?",
                "Consider where you will celebrate.",
                "Compare the SERA shimmer dress, Vaararo jumpsuit and three other options. Try the outfit with your existing shoes, coat and bag, and check delivery for your PIN code.",
                "Compare 5 New Year party looks",
                "NewYearOutfit PartyWear WomenFashionIndia"
            ],
            "detail": [
                "Choose for the venue",
                "Test fit with your coat",
                "5 New Year outfit options",
                "SERA shimmer or Vaararo?"
            ]
        },
        "winter-cardigans-sweaters-for-women-india": {
            "copy": [
                "Dinner outfit needs a warm layer?",
                "Cardigan or pullover?",
                "A removable cardigan can complement an existing party outfit for a chilly journey. Compare four knitwear picks and check fabric, fit and whether the knit layers comfortably.",
                "Compare 4 winter knitwear picks",
                "NewYearStyle WinterParty WinterLayering"
            ],
            "detail": [
                "Choose a removable layer",
                "Check how the knit fits over clothes",
                "4 knitwear picks",
                "Cardigan or pullover?"
            ]
        }
    },
    "2026-12-28": {
        "affordable-beauty-gift-sets-for-women": {
            "copy": [
                "New Year gift exchange soon?",
                "Pick something useful.",
                "Compare six beauty gifting ideas by the recipient's preferences. Consider familiar bath sets or a fragrance sampler; check exact contents and delivery before ordering.",
                "Compare 6 New Year gift ideas",
                "NewYearGifts BeautyGiftSet ShoppingIndia"
            ],
            "detail": [
                "Match the recipient's preferences",
                "Check the exact pack contents",
                "6 New Year gift ideas",
                "Bath gift or fragrance set?"
            ]
        },
        "dry-lips-everyday-care": {
            "copy": [
                "Dry lips before party makeup?",
                "Keep lip care simple.",
                "Compare six everyday lip balm options, including Himalaya, NIVEA, Vaseline and SPF-labelled formats. Avoid picking or licking dry lips; choose a format you tolerate and check the label.",
                "Compare 6 winter lip balms",
                "NewYearBeauty LipCare WinterSkincare"
            ],
            "detail": [
                "Keep lip care simple",
                "Check balm ingredients and format",
                "6 winter lip balm options",
                "Tube, stick or SPF-labelled balm?"
            ]
        }
    },
    "2026-12-29": {
        "christmas-new-year-party-outfits-for-women-india": {
            "copy": [
                "Sequins for New Year's Eve?",
                "Let one statement piece shine.",
                "Compare the SERA shimmer and Leriya sequin dress with more understated alternatives. Check lining, measurements and return terms, and style the look with shoes and a bag you own.",
                "See 5 party dress and jumpsuit ideas",
                "NewYearFashion PartyOutfit PartyDress"
            ],
            "detail": [
                "Let one statement piece shine",
                "Check lining and measurements",
                "5 partywear options",
                "Shimmer dress or understated look?"
            ]
        },
        "best-winter-jackets-for-women-india": {
            "copy": [
                "Rooftop countdown in winter?",
                "Plan the coat before the outfit.",
                "Compare eight jackets and coats by lining, fit and warmth. Check that your coat closes comfortably over your intended party outfit; choose for the actual weather.",
                "Compare 8 winter jacket ideas",
                "NewYearParty WinterCoats PartyLayering"
            ],
            "detail": [
                "Check the coat closes over layers",
                "Choose for the actual weather",
                "8 winter jacket ideas",
                "Puffer, fleece or long coat?"
            ]
        }
    },
    "2026-12-30": {
        "christmas-new-year-party-outfits-for-women-india": {
            "copy": [
                "Ordering for New Year's Eve?",
                "Check delivery before styling.",
                "Compare five dresses and jumpsuits only if the selected size can arrive in time. If not, rewear a favourite outfit with a different accessory. Check fit, lining and return terms.",
                "See the 5 party outfit ideas",
                "NewYearEve LastMinuteOutfit PartyWear"
            ],
            "detail": [
                "Check your PIN-code delivery",
                "Rewear if delivery is too late",
                "5 party outfit ideas",
                "Dress, jumpsuit or your own look?"
            ]
        },
        "winter-travel-accessories-for-women-india": {
            "copy": [
                "New Year plans outdoors?",
                "Remember the small winter layers.",
                "Compare practical accessories such as a shawl, muffler, socks and earmuffs for travelling between venues or taking a winter trip. Check coverage and choose for the weather.",
                "Compare 5 winter accessories",
                "NewYearEve WinterAccessories WinterTravel"
            ],
            "detail": [
                "Pack a useful shawl or muffler",
                "Check warmth and foot coverage",
                "5 practical winter accessories",
                "Shawl, socks or ear coverage?"
            ]
        }
    },
    "2026-12-31": {
        "christmas-new-year-party-outfits-for-women-india": {
            "copy": [
                "Tonight's outfit: no time to shop?",
                "Make your existing pieces work.",
                "Start with a familiar dress or trousers and a statement top. Choose a comfortable shoe, simple bag and removable winter layer. Save the five partywear ideas for future occasions if delivery is too late.",
                "Explore 5 festive style ideas",
                "NewYearEve LastMinuteStyle PartyOutfit"
            ],
            "detail": [
                "Start with clothes you own",
                "Choose comfortable shoes and layers",
                "5 party outfit ideas",
                "A familiar dress or trousers?"
            ]
        },
        "fleece-lined-winter-leggings-stockings-for-women-india": {
            "copy": [
                "Dressing up for the countdown?",
                "Don't forget practical warmth.",
                "If you already own winter tights, test them with your dress and shoes before leaving. Compare five styles for future winter parties by lining, shade and coverage.",
                "Compare 5 winter leggings and stockings",
                "NewYearEve WinterParty WinterTights"
            ],
            "detail": [
                "Try tights with your outfit",
                "Check comfort and shoe fit",
                "5 winter tights for comparison",
                "Sheer-look or opaque fleece?"
            ]
        }
    }
}

def campaign_entry(slug, slot):
    return HOLIDAY_PLAN.get(str(slot)[:10], {}).get(slug)

def eligible_for_campaign(slug, day):
    planned = HOLIDAY_PLAN.get(str(day))
    return planned is None or slug in planned

def holiday_detail(slug, slot):
    entry = campaign_entry(slug, slot)
    return tuple(entry['detail']) if entry else None

def campaign_revision(slug, day):
    day = str(day)
    if campaign_entry(slug, day):
        return 'holiday-' + day + '-' + slug
    if day == '2026-12-24' and slug == 'christmas-new-year-party-outfits-for-women-india':
        return 'holiday-party-2026-12-24'
    if day == '2026-12-24' and slug == 'affordable-beauty-gift-sets-for-women':
        return 'holiday-gifts-2026-12-24'
    if slug == 'winter-office-outfits-for-women-india':
        return 'winter-office-2026-12-13'
    return ''

def seasonal_priority(slug, day, used, revisions=None):
    planned = HOLIDAY_PLAN.get(str(day))
    if planned is not None:
        return -10 + list(planned).index(slug) if slug in planned else 1000
    # Promote each refreshed festive guide once per platform, only during its window.
    revision = campaign_revision(slug, day)
    if revision in ('holiday-party-2026-12-24', 'holiday-gifts-2026-12-24'):
        unseen = revision not in revisions if revisions is not None else slug not in used[-3:]
        if unseen:
            return -5 if revision == 'holiday-party-2026-12-24' else -4
        # Do not select the same festive revision again ahead of other guides.
        return 100
    # Prioritise this new seasonal guide once per platform, then resume rotation.
    if '2026-12-23' <= str(day) <= '2027-01-15' and slug == 'winter-cardigans-sweaters-for-women-india' and slug not in used:
        return -3
    if "2026-12-22" <= str(day) <= "2027-01-15" and slug == "winter-travel-accessories-for-women-india" and slug not in used:
        return -2
    if str(day) == "2026-12-18" and slug in DEC18_CAMPAIGNS and slug not in used:
        return DEC18_CAMPAIGNS.index(slug)
    weekend = {
        "2026-12-19": ("dry-lips-everyday-care", "best-body-lotions-for-dry-skin-in-winter-india", "best-thermal-wear-for-women-india", "affordable-winter-outfits-for-women-in-india"),
        "2026-12-20": ("fleece-lined-winter-leggings-stockings-for-women-india", "elegant-wedding-guest-outfits", "best-face-moisturizers-for-dry-skin-winter-india", "winter-office-outfits-for-women-india"),
    }.get(str(day), ())
    if slug in weekend and slug not in used[-5:]:
        return weekend.index(slug) + (len(weekend) if slug in used else 0)
    return max(len(DEC18_CAMPAIGNS), 2 * len(weekend))

def copy_for(slug, slot=None, fallback=None):
    entry = campaign_entry(slug, slot)
    if entry:
        return tuple(entry['copy'])
    return COPY[slug] if fallback is None else COPY.get(slug, fallback)

def caption_for(slug, url, slot):
    first, second, value, cta, tags=copy_for(slug, slot)
    tracked=url+'?utm_source=linkedin&utm_medium=organic_social&utm_campaign=shopping_guides&utm_content='+slot
    return first+'\n'+second+'\n\n'+value+'\n\n'+cta+': '+tracked+'\n\nAffiliate disclosure: Our website contains affiliate links.\n#SkinAndShade #'+tags.replace(' ',' #')

def render_linkedin(slug,title,path,slot):
    first,second,value,cta,tags=copy_for(slug, slot)
    try:
        ids,label,_,_=topic(title)
    except ValueError:
        if slug not in ('what-to-wear-to-a-job-interview','choosing-fabrics-for-indian-summers','building-a-versatile-everyday-wardrobe'): raise
        ids,label=[7222947,18512526,10815475] if 'interview' in slug else [28917076,8989483,8368060,14271734], 'STYLE GUIDE'
    # Prefer beauty imagery over winter clothing for skincare titles.
    if 'skin' in slug and 'winter' in slug and 'body-lotions' not in slug:
        ids=[8101520,6167442,8102135,8015466,7691110,6167446]
    seed=int(hashlib.sha256((slug+slot).encode()).hexdigest()[:8],16)
    ids=ids[seed%len(ids):]+ids[:seed%len(ids)]
    photo=None
    for asset in ids:
        try:
            response=requests.get(f'https://images.pexels.com/photos/{asset}/pexels-photo-{asset}.jpeg?auto=compress&cs=tinysrgb&w=1600',timeout=15)
            response.raise_for_status()
            with Image.open(BytesIO(response.content)) as im:
                im.load()
                if min(im.size)<600: continue
                photo=ImageOps.exif_transpose(im).convert('RGB')
                break
        except (requests.RequestException,OSError,ValueError): continue
    if photo is None: raise RuntimeError('No relevant photo; skip rather than publish placeholder')
    bg,ink,accent=[('#FFF6EA','#291D24','#85254F'),('#F3F1EA','#1E332C','#365D4C'),('#FAEBDD','#39251D','#985436')][seed%3]
    canvas=Image.new('RGB',(1080,1350),bg)
    d=ImageDraw.Draw(canvas)
    def font(n,bold=True):
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
    def wrapped(t,rect,size,color,bold=True):
        x,y,w,h=rect
        while size>=20:
            f=font(size,bold); lines=[]; line=''
            for word in t.split():
                test=(line+' '+word).strip()
                if line and d.textlength(test,font=f)>w: lines.append(line);line=word
                else: line=test
            if line: lines.append(line)
            step=int(size*1.2)
            if len(lines)*step<=h and all(d.textlength(l,font=f)<=w for l in lines): break
            size-=2
        else: raise RuntimeError('Headline does not fit')
        for i,l in enumerate(lines): d.text((x,y+i*step),l,font=f,fill=color,anchor='lt')
    # Two distinct compositions: image-first or headline-first. Both use large type.
    d.rectangle((0,0,1080,88),fill=accent)
    wrapped('SKINANDSHADE / '+label,(52,25,976,56),31,'white')
    if seed%2:
        canvas.paste(ImageOps.fit(photo,(1080,620),method=Image.Resampling.LANCZOS,centering=(.5,.4)),(0,88))
        d=ImageDraw.Draw(canvas)
        wrapped(first,(55,740,970,170),76,ink)
        wrapped(second,(55,925,970,152),52,accent)
        d.rectangle((0,667,1080,708),fill=ink)
        wrapped('EDITORIAL INSPIRATION • NOT A PRODUCT PHOTO',(52,675,976,30),25,'white')
    else:
        wrapped(first,(55,125,970,180),78,ink)
        wrapped(second,(55,325,970,125),55,accent)
        canvas.paste(ImageOps.fit(photo,(1080,600),method=Image.Resampling.LANCZOS,centering=(.5,.4)),(0,460))
        d=ImageDraw.Draw(canvas)
        d.rectangle((0,1020,1080,1060),fill=ink)
        wrapped('EDITORIAL INSPIRATION • NOT A PRODUCT PHOTO',(52,1028,976,30),25,'white')
    d.rounded_rectangle((50,1100,1030,1210),radius=20,fill=accent)
    wrapped(cta+' →',(83,1132,900,60),43,'white')
    wrapped('skinandshade.shop',(55,1250,970,70),50,ink)
    canvas.save(path,'JPEG',quality=93,optimize=True)
    print('LinkedIn creative validated: article-specific headline, CTA, photo source',asset)
    return str(asset)
