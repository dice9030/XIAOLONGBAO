import cv2,sys,os
from PIL import Image,ImageDraw
base="D:/Users/ASUS/Documents/DESARROLLO/DOCKER/web/"
cap=cv2.VideoCapture(base+"video/vibecoder.mp4")
fps=cap.get(cv2.CAP_PROP_FPS);n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
print(fps,n)
out=base+"vibecoder/docs/frames/"
thumbs=[]
step=int(fps/2)
for i in range(0,n,step):
    cap.set(cv2.CAP_PROP_POS_FRAMES,i);ok,f=cap.read()
    if not ok:break
    t=i/fps
    cv2.imwrite(out+f"f_{t:05.1f}.jpg",f)
    if abs(t-round(t))<0.01:
        im=Image.fromarray(cv2.cvtColor(f,cv2.COLOR_BGR2RGB)).resize((144,256))
        ImageDraw.Draw(im).text((4,4),f"{t:.0f}s",fill=(255,0,0));thumbs.append(im)
cols=10;rows=(len(thumbs)+cols-1)//cols
sheet=Image.new("RGB",(cols*144,rows*256))
for k,im in enumerate(thumbs):sheet.paste(im,((k%cols)*144,(k//cols)*256))
sheet.save(base+"vibecoder/docs/contact.jpg",quality=85)
print(sheet.size)
