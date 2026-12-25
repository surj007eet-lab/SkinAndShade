"""Publications are never attempted by these tests; test images are synthetic."""
import pathlib
import tempfile
import unittest
from PIL import Image, ImageDraw
from automation.campaign_tracks import TRACK_PLAN, planned_track, planned_slug
from automation.product_assets import bare_products, select_photos
from automation.product_layout import reel_frame, linkedin_frame
from automation.product_caption import product_caption
from automation.social_reel import render_reel

DAY="2026-12-25"
SLUG=TRACK_PLAN[DAY][0]
SLOT=DAY+"-am"

def fixture_photos(slug,platform,slot):
    items=bare_products(slug)
    approvals={a:{"source":u,"channels":[platform],"permission":"TEST ONLY"} for a,n,u,t in items}
    positions={u:i for i,(a,n,u,t) in enumerate(items)}
    def loader(url):
        i=positions[url]
        image=Image.new("RGB",(420,640),("white","#E2DBFD","#DBF0E2","#F5E0D8","#D4E8FA","#F9D9E5")[i%6])
        draw=ImageDraw.Draw(image); draw.rectangle((40+i*8,80,350,550),outline="black",width=6); draw.text((60,130),"TEST IMAGE "+str(i),fill="black")
        return image
    return select_photos(slug,platform,slot,count=3,loader=loader,approvals=approvals,history={})

class QualityTests(unittest.TestCase):
    def test_dated_tracks_and_product_coverage(self):
        for day,(occasion,season) in TRACK_PLAN.items():
            self.assertNotEqual(occasion,season)
            for platform in ("linkedin","instagram"):
                self.assertEqual(planned_slug(day,day+"-am",platform),occasion)
                self.assertEqual(planned_slug(day,day+"-pm",platform),season)
                self.assertEqual(planned_track(day,day+"-am",platform),"occasion")
                self.assertEqual(planned_track(day,day+"-pm",platform),"season")
            self.assertIn(planned_slug(day,day+"-pm","facebook"),(occasion,season))
            self.assertGreaterEqual(len(bare_products(occasion)),3)
            self.assertGreaterEqual(len(bare_products(season)),3)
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
        for i,p in enumerate(photos):
            base,box=reel_frame("occasion","instagram","New Year party outfits?", "Compare details",i,p)
            x,y,image=box
            self.assertLessEqual(x+image.width+24,930)
            self.assertGreaterEqual(x-24,70)
            self.assertGreaterEqual(y,405)
            self.assertLessEqual(y+image.height,1330)
            self.assertEqual(base.size,(1080,1920))
        with tempfile.TemporaryDirectory() as td:
            p=pathlib.Path(td)/"linkedin.jpg"
            linkedin_frame("occasion","New Year party outfits?",photos,"Compare the real picks",p)
            with Image.open(p) as im: self.assertEqual(im.size,(1080,1350))
        caption=product_caption(SLUG,"https://skinandshade.shop/guides/"+SLUG,SLOT,"instagram",photos)
        for p in photos:self.assertIn(p.name,caption)
        self.assertIn("utm_campaign=occasion",caption)
        self.assertNotIn("Editorial inspiration",caption)
    def test_recent_hero_and_set_not_repeated(self):
        photos=fixture_photos(SLUG,"instagram",SLOT)
        items=bare_products(SLUG)
        approvals={a:{"source":u,"channels":["instagram"],"permission":"TEST ONLY"} for a,n,u,t in items}
        lookup={u:i for i,(a,n,u,t) in enumerate(items)}
        def loader(url):
            return Image.new("RGB",(400,600),(lookup[url]*30,20,80))
        previous={"2026-12-24-am":{"status":"published","product_asins":[p.asin for p in photos]}}
        next_photos=select_photos(SLUG,"instagram",SLOT,loader=loader,approvals=approvals,history=previous)
        self.assertNotEqual(photos[0].asin,next_photos[0].asin)
        self.assertNotEqual({p.asin for p in photos},{p.asin for p in next_photos})
if __name__=="__main__": unittest.main()
