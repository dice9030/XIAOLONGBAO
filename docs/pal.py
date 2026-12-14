from PIL import Image
def g(t,pts):
    im=Image.open(f"frames/f_{t:05.1f}.jpg").convert("RGB")
    for n,(x,y) in pts.items():print(t,n,'#%02X%02X%02X'%im.getpixel((x,y)))
g(0,{"outerbg":(5,5),"darkvig_edge":(40,130),"darkcenter":(180,200)})
g(5,{"hero_wine":(40,170),"hero_wine2":(100,250),"beige":(250,220),"header_red":(60,120),"yellowbtn":(220,118)})
g(14,{"menu_white":(30,150),"menu_plate":(60,230),"title_red":(170,145)})
g(26,{"book_page":(260,200),"cream":(300,170)})
g(36,{"darkbox":(350-60,170+30),"yellow":(240,215)})
g(52,{"crimson":(100,150),"crimsonB":(300,250)})
g(58,{"foot":(150,230)})
