import json, os, sys, urllib.request
from io import BytesIO
from PIL import Image
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = r"D:\Практика Веб\Проект_22"
PRODUCTS = os.path.join(ROOT, "js", "data-products.js")
OUT = os.path.join(ROOT, "assets", "_color_map.json")
LIMIT = int(sys.argv[1]) if len(sys.argv)>1 else 200

txt = open(PRODUCTS, encoding='utf-8').read()
start = txt.find('['); end = txt.rfind(']') + 1
products = json.loads(txt[start:end])

def rgb_to_hsv(r,g,b):
    r,g,b = r/255.0,g/255.0,b/255.0
    mx=max(r,g,b); mn=min(r,g,b); d=mx-mn
    if d==0: h=0
    elif mx==r: h=(60*((g-b)/d)+360)%360
    elif mx==g: h=(60*((b-r)/d)+120)%360
    else: h=(60*((r-g)/d)+240)%360
    s=0 if mx==0 else d/mx
    v=mx
    return h,s*100,v*100

def classify_pixel(r,g,b,a=255):
    if a < 40: return None
    h,s,v = rgb_to_hsv(r,g,b)
    if v > 96 and s < 8: return None
    if v < 8 and s < 15: return 'Чёрный'
    if s < 10:
        if v > 90: return None
        if v > 75: return 'Молочный'
        if v > 58: return 'Бежевый'
        if v > 35: return 'Серый'
        return 'Чёрный'
    if h < 12 or h >= 350:
        return 'Розовый' if (s < 45 and v > 55) else 'Красный'
    if h < 25:
        return 'Коричневый' if v < 60 else ('Розовый' if s < 45 else 'Красный')
    if h < 45:
        return 'Коричневый' if v < 45 else ('Бежевый' if s < 35 else 'Жёлтый')
    if h < 70:
        return 'Бежевый' if s < 30 else 'Жёлтый'
    if h < 170:
        return 'Зелёный'
    if h < 200:
        return 'Голубой' if v > 45 else 'Синий'
    if h < 255:
        return 'Синий'
    if h < 290:
        return 'Розовый' if (s < 45 and v > 55) else 'Синий'
    if h < 330:
        return 'Розовый'
    return 'Розовый' if s < 55 else 'Красный'

def dominant_color(img_bytes):
    img = Image.open(BytesIO(img_bytes)).convert('RGBA')
    img.thumbnail((80,80))
    pixels = list(img.getdata())
    counts = Counter()
    for (r,g,b,a) in pixels:
        c = classify_pixel(r,g,b,a)
        if c: counts[c] += 1
    total = sum(counts.values())
    if total == 0:
        counts2=Counter()
        for (r,g,b,a) in pixels:
            if a<40: continue
            h,s,v=rgb_to_hsv(r,g,b)
            if s<10:
                if v>85: counts2['Белый']+=1
                elif v>65: counts2['Бежевый']+=1
                elif v>35: counts2['Серый']+=1
                else: counts2['Чёрный']+=1
            else:
                c=classify_pixel(r,g,b,a) or 'Многоцветный'
                counts2[c]+=1
        counts=counts2; total=sum(counts.values())
    if total == 0: return 'Бежевый'
    items = [(k,v) for k,v in counts.most_common() if v/total >= 0.08]
    if not items: items = counts.most_common()
    top_name, top_n = items[0]
    top_share = top_n/total
    if len(items) >= 2:
        second_name, second_n = items[1]
        second_share = second_n/total
        neutrals = {'Белый','Молочный','Бежевый','Натуральный лён','Пастельный','Серый','Чёрный'}
        if top_name not in neutrals and second_name not in neutrals and second_share > 0.30 and top_share < 0.55:
            return 'Многоцветный'
        if top_share < 0.45 and second_share > 0.22 and not (top_name in neutrals and second_name in neutrals):
            if top_share < second_share * 1.5:
                return 'Многоцветный'
    return top_name

cache = {}
if os.path.exists(OUT):
    try: cache = json.load(open(OUT, encoding='utf-8'))
    except: cache = {}

def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read()

todo=[]
for p in products:
    pid=str(p['id'])
    if pid in cache and cache[pid]:
        continue
    img = (p.get('image') or (p.get('images') or [None])[0])
    todo.append((pid,img))
    if len(todo)>=LIMIT: break

def work(item):
    pid,img=item
    if not img: return pid,'Бежевый',True
    try:
        return pid,dominant_color(fetch(img)),True
    except Exception:
        return pid,'Бежевый',False

ok=0; err=0
with ThreadPoolExecutor(max_workers=12) as ex:
    futs=[ex.submit(work,t) for t in todo]
    for f in as_completed(futs):
        pid,color,success=f.result()
        cache[pid]=color
        if success: ok+=1
        else: err+=1

json.dump(cache, open(OUT,'w',encoding='utf-8'), ensure_ascii=False)
missing = sum(1 for p in products if str(p['id']) not in cache or not cache[str(p['id'])])
print(f'processed={len(todo)} ok={ok} err={err} cached={len(cache)} missing={missing}')
