"""Offline regression tests; no calls to Wikimedia."""
import importlib.util, json, tempfile, unittest, urllib.error
from pathlib import Path
from unittest.mock import patch
ROOT=Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location("photo_importer",ROOT/"scripts/import-example-photos.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
class PhotoImportTests(unittest.TestCase):
    def test_rate_limit_no_retry(self):
        error=urllib.error.HTTPError("https://commons.wikimedia.org/w/api.php",429,"rate limited",{"Retry-After":"120"},None)
        with patch.object(m,"pace"),patch.object(m.urllib.request,"urlopen",side_effect=error) as request,patch.object(m.time,"sleep") as sleep:
            with self.assertRaises(m.RateLimited) as caught:
                m.fetch("https://commons.wikimedia.org/w/api.php")
            self.assertEqual(caught.exception.retry_after,"120")
            request.assert_called_once()
            sleep.assert_not_called()
    def test_missing_file_no_retry(self):
        error=urllib.error.HTTPError("https://commons.wikimedia.org/w/api.php",404,"missing",{},None)
        with patch.object(m,"pace"),patch.object(m.urllib.request,"urlopen",side_effect=error) as request,patch.object(m.time,"sleep") as sleep:
            with self.assertRaises(urllib.error.HTTPError):
                m.fetch("https://commons.wikimedia.org/w/api.php")
            request.assert_called_once()
            sleep.assert_not_called()
    def test_rate_limit_no_original_fallback(self):
        source={"licenseHint":"CC0","file":"File:Example.jpg"}
        with patch.object(m,"wikimedia_meta",side_effect=m.RateLimited("120")),patch.object(m,"direct_url") as direct:
            with self.assertRaises(m.RateLimited):
                m.import_one({},source)
            direct.assert_not_called()
    def test_batch_halts_and_preserves_earlier_result(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            catalog=root/"catalog.json";selected=root/"selected.json"
            names=["one","two","three"]
            catalog.write_text(json.dumps({"items":[{"name":name,"status":"pending","photo":None} for name in names]}))
            selected.write_text(json.dumps([{"name":name,"file":"File:"+name+".jpg","kind":"photo","reviewStatus":"candidate","strictMetadata":True,"visualReview":"pending","licenseHint":"api"} for name in names]))
            photo={"license":"CC0","verification":"test"}
            with patch.object(m,"ROOT",root),patch.object(m,"CATALOG",catalog),patch.object(m,"SELECTED",selected),patch.object(m,"import_one",side_effect=[photo,m.RateLimited("90")]) as importer,patch.object(m,"sync") as sync:
                m.main()
                self.assertEqual(importer.call_count,2)
                sync.assert_called_once()
                items=sync.call_args.args[0]["items"]
                self.assertEqual([i["status"] for i in items],["registered","pending","pending"])
                report=json.loads((root/"photo-import-report.json").read_text())
                self.assertEqual(report["added"],1)
                self.assertEqual(report["halted"]["retryAfter"],"90")
                self.assertEqual(report["pending"],2)
if __name__=="__main__":
    unittest.main()
