from PIL import Image
import sys
ts=sys.argv[2:]
ims=[Image.open(f"frames/f_{float(t):05.1f}.jpg") for t in ts]
w,h=ims[0].size
s=Image.new("RGB",(w*len(ims),h))
for i,im in enumerate(ims):s.paste(im,(i*w,0))
s=s.resize((s.width*2//1 if len(ims)<=3 else s.width*3//2,s.height*2//1 if len(ims)<=3 else s.height*3//2))
s.save(sys.argv[1])
