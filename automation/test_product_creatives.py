"""Publications are never attempted by these tests; test images are synthetic."""
import pathlib
import json
import tempfile
import unittest
from PIL import Image, ImageDraw
from automation.campaign_tracks import TRACK_PLAN, FACEBOOK_GUIDE_OVERRIDES, INSTAGRAM_AM_OVERRIDES, planned_track, planned_slug
from automation.product_assets import bare_products, select_photos, image_key, MERCHANT_LINK_HOLDS, MANIFEST
from automation.product_layout import reel_frame, linkedin_frame
from automation.product_caption import product_caption
from automation.social_reel import render_reel, DURATION
from automation.reel_editorial import EDITORIAL, VISUAL_ORDER, copy_for_photo

DAY="2026-12-25"
SLUG=TRACK_PLAN[DAY][0]
SLOT=DAY+"-am"

def fixture_photos(slug,platform,slot,*,reel_histories=None,approvals=None):
    items=bare_products(slug)
    if approvals is None:
        approvals={a:{"source":u,"channels":[platform],"permission":"TEST ONLY"} for a,n,u,t in items}
    positions={u:i for i,(a,n,u,t) in enumerate(items)}
    def loader(url):
        i=positions[url]
        image=Image.new("RGB",(420,640),("white","#E2DBFD","#DBF0E2","#F5E0D8","#D4E8FA","#F9D9E5")[i%6])
        draw=ImageDraw.Draw(image); draw.rectangle((40+i*8,80,350,550),outline="black",width=6); draw.text((60,130),"TEST IMAGE "+str(i),fill="black")
        return image
    return select_photos(slug,platform,slot,count=3,loader=loader,approvals=approvals,history={},reel_histories=reel_histories)

class QualityTests(unittest.TestCase):
    def test_dated_tracks_and_product_coverage(self):
        approvals=json.loads(MANIFEST.read_text())
        for day,(occasion,season) in TRACK_PLAN.items():
            self.assertNotEqual(occasion,season)
            for platform in ("linkedin","instagram"):
                expected_am=INSTAGRAM_AM_OVERRIDES[day][0] if day in INSTAGRAM_AM_OVERRIDES and platform=="instagram" else occasion
                self.assertEqual(planned_slug(day,day+"-am",platform),expected_am)
                self.assertEqual(planned_slug(day,day+"-pm",platform),season)
                self.assertEqual(planned_track(day,day+"-am",platform),"occasion")
                self.assertEqual(planned_track(day,day+"-pm",platform),"season")
            fb=planned_slug(day,day+"-pm","facebook")
            self.assertEqual(fb, FACEBOOK_GUIDE_OVERRIDES[day][0] if day in FACEBOOK_GUIDE_OVERRIDES else (occasion if planned_track(day,day+"-pm","facebook")=="occasion" else season))
            self.assertGreaterEqual(len(bare_products(occasion)),3)
            self.assertGreaterEqual(len(bare_products(season)),3)
            # A guide may contain website-only products. Only exact social
            # permissions are candidates; production still rejects missing
            # editorial copy, recent products and insufficient decoded photos.
            for platform,slug in (("instagram",planned_slug(day,day+"-am","instagram")),("instagram",season),("facebook",fb)):
                approved=[asin for asin,_,source,_ in bare_products(slug)
                          if asin not in MERCHANT_LINK_HOLDS and approvals.get(asin,{}).get("source")==source
                          and platform in approvals[asin].get("channels",[]) and approvals[asin].get("permission")]
                # The Dec 31 party-accessories plan is intentionally held until
                # three exact cleared assets exist; validate fail-closed instead
                # of treating missing clearance as permission to publish.
                if day=="2026-12-31" and platform=="facebook" and len(approved)<3:
                    with self.assertRaisesRegex(RuntimeError,"Slot held"):
                        fixture_photos(slug,platform,day+"-pm",reel_histories={},approvals=approvals)
                    continue
                self.assertGreaterEqual(len(approved),3,(day,platform,slug))
                for asin in approved:
                    self.assertIn(asin,EDITORIAL)
                    self.assertIn(asin,VISUAL_ORDER[slug])
        with self.assertRaises(RuntimeError): planned_slug("2027-02-01","2027-02-01-am","instagram")
    def test_no_permission_no_post(self):
        with self.assertRaisesRegex(RuntimeError,"Slot held"):
            select_photos(SLUG,"instagram",SLOT,approvals={},history={})
    def test_duplicate_image_rejected(self):
        items=bare_products(SLUG)
        approvals={a:{"source":u,"channels":["instagram"],"permission":"TEST"} for a,n,u,t in items}
        with self.assertRaisesRegex(RuntimeError,"Slot held"):
            select_photos(SLUG,"instagram",SLOT,loader=lambda _:Image.new("RGB",(400,600),"red"),approvals=approvals,history={})
    def test_photo_area_and_text_bands(self):
        photos=fixture_photos(SLUG,"instagram",SLOT)
        self.assertEqual(len(DURATION),4)
        for i,p in enumerate(photos):
            label,hook,cue=copy_for_photo(p.asin)
            base,box=reel_frame("occasion","instagram",hook,cue,i,p,label=label)
            x,y,image=box
            self.assertLessEqual(x+image.width+16,923)
            self.assertGreaterEqual(x-16,79)
            self.assertGreaterEqual(y,405)
            self.assertLessEqual(y+image.height,1330)
            self.assertEqual(base.size,(1080,1920))
        with tempfile.TemporaryDirectory() as td:
            p=pathlib.Path(td)/"linkedin.jpg"
            linkedin_frame("occasion","New Year party outfits?",photos,"Compare the real picks",p)
            with Image.open(p) as im: self.assertEqual(im.size,(1080,1350))
        caption=product_caption(SLUG,"https://skinandshade.shop/guides/"+SLUG,SLOT,"instagram",photos)
        for p in photos:
            self.assertIn(copy_for_photo(p.asin)[0],caption)
            self.assertNotIn(p.name,caption)
        self.assertIn("skinandshade.shop",caption)
        self.assertTrue(caption.startswith("Affiliate:"))
        self.assertIn("Follow SkinAndShade",caption)
        from automation.social_reel import affiliate_badge, DISCLOSURE_BOX, DISCLOSURE_SECONDS, REEL_CTA
        self.assertGreaterEqual(DISCLOSURE_SECONDS,sum(DURATION)/3)
        self.assertTrue(product_caption(SLUG,"https://skinandshade.shop/guides/"+SLUG,SLOT,"linkedin",photos).startswith("Affiliate:"))
        self.assertEqual(affiliate_badge().size,DISCLOSURE_BOX[2:])
        self.assertIn("Follow",REEL_CTA)

        for platform in ("instagram","facebook"):
            for i,p in enumerate(photos):
                label,hook,cue=copy_for_photo(p.asin)
                img,box=reel_frame("occasion",platform,hook,cue,i,p,label=label)
                self.assertIsNotNone(box)
                x,y,photo=box
                self.assertTrue(60<=x-16 and x+photo.width+16<=950 and 405<=y and y+photo.height<=1330)
            img,box=reel_frame("occasion",platform,"Find your favourite","EXPLORE THE GUIDE",3,cta_lines=("Compare fit and fabric.","Choose for your plans.","Check delivery."))
            self.assertIsNone(box)
        self.assertNotEqual(reel_frame("occasion","instagram","Find your favourite","LINK IN BIO",3,cta_lines=("Compare fit.","Choose for plans.","Check delivery."))[0].tobytes(),reel_frame("occasion","facebook","Find your favourite","EXPLORE THE GUIDE",3,cta_lines=("Compare fit.","Choose for plans.","Check delivery."))[0].tobytes())
        self.assertIn("utm_campaign=occasion",caption)
        self.assertNotIn("Editorial inspiration",caption)
    def test_recent_products_ring_fenced_even_when_hero_changes(self):
        photos=fixture_photos(SLUG,"instagram",SLOT)
        prior={"2026-12-24-am":{"status":"published","product_asins":[p.asin for p in photos]}}
        with self.assertRaisesRegex(RuntimeError,"fresh, cross-channel"):
            fixture_photos(SLUG,"instagram",SLOT,reel_histories={"instagram":prior})
    def test_cross_channel_same_day_disjoint_products(self):
        slug=TRACK_PLAN["2026-12-28"][1]
        slot="2026-12-28-pm"
        first=fixture_photos(slug,"facebook",slot)
        prior={slot:{"status":"published","product_asins":[p.asin for p in first],"photo_sources":[p.source for p in first]}}
        second=fixture_photos(slug,"instagram",slot,reel_histories={"facebook":prior})
        self.assertFalse({p.asin for p in first}&{p.asin for p in second})
        self.assertFalse({image_key(p.source) for p in first}&{image_key(p.source) for p in second})
    def test_attempted_and_duplicate_photo_ids_are_reserved(self):
        photo=fixture_photos(SLUG,"instagram",SLOT)[0]
        # Same normalized image despite resized link and a different ASIN.
        prior={SLOT:{"status":"attempted","product_asins":["ZZZZZZZZZZ"],"photo_sources":[photo.source.split(".jpg")[0]+".jpg?different=1"]}}
        other=fixture_photos(SLUG,"facebook",SLOT,reel_histories={"instagram":prior})
        self.assertNotIn(photo.asin,{p.asin for p in other})
    def test_unseen_products_win_before_visual_rank(self):
        slug=TRACK_PLAN["2026-12-28"][1]
        slot="2026-12-28-pm"
        first=fixture_photos(slug,"instagram",slot)
        prior={"2026-12-20-pm":{"status":"published","product_asins":[p.asin for p in first]}}
        # Three more recent unrelated posts allow old picks, but unseen still win.
        for d in ("21","22","23"):
            prior["2026-12-"+d+"-pm"]={"status":"published","product_asins":["ZZZZZZZZZ"+d[-1]]}
        next_photos=fixture_photos(slug,"instagram",slot,reel_histories={"instagram":prior})
        self.assertFalse({p.asin for p in first}&{p.asin for p in next_photos})

    def test_unverified_merchant_or_variant_assets_excluded(self):
        slug="affordable-beauty-gift-sets-for-women"
        for channel in ("instagram","facebook","linkedin"):
            picks=fixture_photos(slug,channel,"2026-12-31-am" if channel!="facebook" else "2026-12-31-pm",reel_histories={},approvals=json.loads(MANIFEST.read_text()))
            self.assertEqual(len(picks),3)
            self.assertFalse({p.asin for p in picks}&MERCHANT_LINK_HOLDS)
            self.assertEqual({p.asin for p in picks},{"B09QD29JRP","B07N74S6MZ","B0CHW268JT"})

if __name__=="__main__": unittest.main()
