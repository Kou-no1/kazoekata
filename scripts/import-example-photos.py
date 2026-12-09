"""Import only explicitly selected, source-reviewed Wikimedia Commons photographs.

No runtime third-party requests. All output is local, stripped of EXIF, and attributed.
No automatic search or automatic approval of unrelated images.
"""
import datetime, hashlib, html, io, json, re, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT=Path(__file__).resolve().parent.parent
DIR=ROOT/"assets/example-photos"
CATALOG=DIR/"catalog.json"
SELECTED=DIR/"selected-sources.json"
AGENT="Manabitane-Kazoekata/2.7 (educational thumbnail preparation; https://github.com/Kou-no1/kazoekata)"
DATE=datetime.date.today().isoformat()
# Keep a conservative gap between all metadata and original-file requests.
MIN_REQUEST_GAP=2.0
_last_request=None
class RateLimited(RuntimeError):
    def __init__(self, retry_after=None):
        self.retry_after=retry_after
        super().__init__("Wikimedia returned HTTP 429; batch stopped"+(" (Retry-After: "+str(retry_after)+")" if retry_after else ""))
def pace():
    global _last_request
    now=time.monotonic()
    if _last_request is not None:
        wait=MIN_REQUEST_GAP-(now-_last_request)
        if wait>0: time.sleep(wait)
    _last_request=time.monotonic()
def fetch(url,limit=20_000_000):
    u=urllib.parse.urlsplit(url)
    if u.scheme!="https" or u.hostname not in {"commons.wikimedia.org","upload.wikimedia.org"}:
        raise ValueError("Unexpected host")
    for attempt in range(3):
        try:
            pace()
            req=urllib.request.Request(url,headers={"User-Agent":AGENT,"Accept":"*/*"})
            with urllib.request.urlopen(req,timeout=25) as res:
                host=urllib.parse.urlsplit(res.geturl()).hostname
                if host not in {"commons.wikimedia.org","upload.wikimedia.org"}: raise ValueError("Redirect host")
                data=res.read(limit+1)
                if len(data)>limit: raise ValueError("Too large")
                return data
        except urllib.error.HTTPError as e:
            if e.code==429:
                # Do not retry, switch endpoint or use the original-URL fallback.
                raise RateLimited(e.headers.get("Retry-After") if e.headers else None) from e
            if e.code<500 or attempt==2: raise
            time.sleep(4*(attempt+1))
        except (urllib.error.URLError, TimeoutError):
            if attempt==2: raise
            time.sleep(4*(attempt+1))
def text(value):
    return " ".join(html.unescape(re.sub(r"<[^>]+>"," ",value or "")).split())
def canon_license(s):
    s=text(s).strip().lower()
    if "noncommercial" in s or "-nc" in s or "no derivatives" in s or "-nd" in s: return None
    if s in {"public domain","pd"}: return "PD"
    if s in {"cc0","cc0 1.0","cc zero"}: return "CC0"
    m=re.fullmatch(r"cc by(-sa)? (2\.0|2\.5|3\.0|4\.0)",s)
    return ("CC BY-SA " if m and m[1] else "CC BY ")+m[2] if m else None
def license_url(license):
    if license=="PD": return ""
    if license=="CC0": return "https://creativecommons.org/publicdomain/zero/1.0/"
    bits=license.split(" ")
    return "https://creativecommons.org/licenses/"+bits[1].lower()+"/"+bits[2]+"/"
def wikimedia_meta(file):
    q=urllib.parse.urlencode({"action":"query","format":"json","formatversion":"2","titles":file,"prop":"imageinfo","iiprop":"url|size|mime|sha1|extmetadata","redirects":"1"})
    obj=json.loads(fetch("https://commons.wikimedia.org/w/api.php?"+q,4_000_000))
    p=obj["query"]["pages"][0]
    if p.get("missing") or not p.get("imageinfo"): raise ValueError("Missing file "+file)
    if p["title"].replace("_"," ")!=file.replace("_"," "): raise ValueError("Unexpected redirect")
    i=p["imageinfo"][0]
    m=i.get("extmetadata",{})
    def val(key): return m.get(key,{}).get("value","")
    lic=canon_license(val("LicenseShortName"))
    if not lic: raise ValueError("Unsupported license "+text(val("LicenseShortName")))
    if i.get("mime") not in {"image/jpeg","image/png"}: raise ValueError("Not a raster source")
    return i,lic,text(val("Artist")),text(val("ImageDescription"))
def direct_url(file):
    # Wikimedia original file path from the explicitly reviewed Commons title.
    filename=file.removeprefix("File:").replace(" ","_")
    digest=hashlib.md5(filename.encode("utf-8")).hexdigest()
    return "https://upload.wikimedia.org/wikipedia/commons/"+digest[0]+"/"+digest[:2]+"/"+urllib.parse.quote(filename,safe="")
def import_one(item,source):
    expected=source["licenseHint"]
    if expected!="api" and not canon_license(expected): raise ValueError("Unapproved license")
    try:
        i,lic,author,desc=wikimedia_meta(source["file"])
        if expected!="api" and lic!=expected: raise ValueError("License mismatch: "+str(lic)+" vs "+expected)
        if not author: author=source["authorHint"]
        if not author: raise ValueError("Author missing")
        url=i["url"]
        if i.get("size",0)>20_000_000: raise ValueError("Original exceeds size limit")
        original=fetch(url)
        # Wikimedia exposes SHA-1 in base 36.
        raw_sha1=i.get("sha1","")
        if source.get("strictMetadata") and not raw_sha1: raise ValueError("Missing original SHA-1")
        if raw_sha1:
            # Wikimedia API versions may expose hexadecimal or MediaWiki base-36 SHA-1.
            radix=16 if re.fullmatch(r"[0-9a-fA-F]{40}",raw_sha1) else 36
            if int(hashlib.sha1(original).hexdigest(),16)!=int(raw_sha1,radix): raise ValueError("Original checksum mismatch")
        method="commons-api-and-reviewed-source"
    except (urllib.error.URLError,TimeoutError) as e:
        if source.get("strictMetadata") or expected=="api": raise
        # Do not infer a license. The exact source page and license were already reviewed
        # and recorded in selected-sources.json. If the API itself is unreachable, the
        # known original URL may still be retrieved. Label that verification level.
        lic=expected;author=source["authorHint"];desc=source["review"]
        url=direct_url(source["file"])
        original=fetch(url)
        method="reviewed-source-page"
    image=ImageOps.exif_transpose(Image.open(io.BytesIO(original)))
    if image.format not in {None,"JPEG","PNG"}: raise ValueError("Unexpected image format")
    if image.width<160 or image.height<100: raise ValueError("Image too small")
    original_width,original_height=image.size
    # Crop only a manually selected normalized box after orientation correction.
    box=source.get("cropBox")
    if box is not None:
        if len(box)!=4 or not (0<=box[0]<box[2]<=1 and 0<=box[1]<box[3]<=1): raise ValueError("Invalid reviewed crop")
        bounds=tuple(round(v*n) for v,n in zip(box,(original_width,original_height,original_width,original_height)))
        image=image.crop(bounds)
        if min(image.size)<100: raise ValueError("Crop too small")
    image=image.convert("RGB")
    image.thumbnail((320,320),Image.Resampling.LANCZOS)
    path="assets/example-photos/"+item["id"]+".webp"
    output=ROOT/path
    buf=io.BytesIO();image.save(buf,format="WEBP",quality=78,method=6)
    data=buf.getvalue()
    if len(data)>100000: raise ValueError("Thumbnail too large")
    output.write_bytes(data)
    return {
      "path":path,"kind":source["kind"],"author":author,"license":lic,"licenseUrl":license_url(lic),
      "source":"https://commons.wikimedia.org/wiki/"+urllib.parse.quote(source["file"].replace(" ","_"),safe=":"),
      "sourceFile":source["file"],"originalUrl":url,"masterWidth":original_width,"masterHeight":original_height,
      "originalSha256":hashlib.sha256(original).hexdigest(),"width":image.width,"height":image.height,
      "sha256":hashlib.sha256(data).hexdigest(),"reviewedAt":source["reviewedAt"],"downloadedAt":DATE,
      "review":source["review"],"sourceDescription":desc[:500],"verification":method,
      "visualReview":source.get("visualReview","pending"),
      "selectionStatus":source["reviewStatus"],
      **({"cropBox":box} if box is not None else {}),
      "changes":"EXIF orientation, "+("reviewed crop, " if box is not None else "")+"proportional resize, WebP conversion; attribution and original license retained"
    }
def sync(catalog):
    photos={i["name"]:i["photo"] for i in catalog["items"] if i["status"]=="registered"}
    (ROOT/"example-photos.js").write_text("/* Generated from the example photo catalog; only registered local assets. */\nwindow.EXAMPLE_PHOTOS="+json.dumps(photos,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    CATALOG.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    sw=ROOT/"sw.js";s=sw.read_text(encoding="utf-8")
    s=re.sub(r"const PHOTO_SHELL=\[[^\n]*\];","const PHOTO_SHELL="+json.dumps([p["path"] for p in photos.values()],separators=(",",":"))+";",s)
    # Cache must change whenever photo bundle changes.
    digest=hashlib.sha256(json.dumps(photos,ensure_ascii=False,sort_keys=True).encode("utf-8")).hexdigest()[:10]
    s=re.sub(r'const VERSION="[^"]+";',f'const VERSION="2.7.0-photos-{digest}";',s)
    sw.write_text(s,encoding="utf-8")
def main():
    catalog=json.loads(CATALOG.read_text(encoding="utf-8"))
    selected=json.loads(SELECTED.read_text(encoding="utf-8"))
    index={i["name"]:i for i in catalog["items"]}
    errors=[];added=0;halted=None
    for s in selected:
        if s["reviewStatus"]=="blocked": continue
        if s["kind"] not in {"photo","scene"}: raise ValueError("Unsupported asset kind")
        if s["reviewStatus"]=="candidate":
            if not s.get("strictMetadata") or s.get("visualReview")!="pending" or s.get("licenseHint")!="api": raise ValueError("Candidate must require API metadata and visual review")
        elif s["reviewStatus"]!="source-reviewed": raise ValueError("Unreviewed source")
        item=index[s["name"]]
        if item["status"]=="registered" and item["photo"]["sourceFile"]==s["file"] and item["photo"].get("cropBox")==s.get("cropBox"): continue
        try:
            p=import_one(item,s);item["photo"]=p;item["status"]="registered";added+=1
            print("OK",s["name"],p["license"],p["verification"],flush=True)
        except RateLimited as e:
            halted={"name":s["name"],"reason":"rate_limited","retryAfter":e.retry_after}
            errors.append({"name":s["name"],"error":str(e)[:250]})
            print("HALT",s["name"],str(e),flush=True)
            break
        except Exception as e:
            errors.append({"name":s["name"],"error":str(e)[:250]});print("PENDING",s["name"],str(e)[:250],flush=True)
    if added: sync(catalog)
    report={"registered":sum(i["status"]=="registered" for i in catalog["items"]),"added":added,"pending":sum(i["status"]=="pending" for i in catalog["items"]),"errors":errors,"halted":halted}
    (ROOT/"photo-import-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False),flush=True)
if __name__=="__main__":main()
