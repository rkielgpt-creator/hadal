import cv2,numpy as np,sys
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);im=[cv2.imread(f) for f in sys.argv[4:]];im=[cv2.resize(i,(w,int(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA) for i in im]
while len(im)%cols:im.append(np.zeros_like(im[0]))
cv2.imwrite(out,np.vstack([np.hstack(im[i:i+cols]) for i in range(0,len(im),cols)]))
