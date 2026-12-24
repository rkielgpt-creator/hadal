import cv2,glob,sys,numpy as np
pre,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);a=int(sys.argv[5]) if len(sys.argv)>5 else 0;b=int(sys.argv[6]) if len(sys.argv)>6 else 999
f=sorted(glob.glob(pre+'_*.jpg'))[a:b];I=[cv2.imread(x) for x in f];h=int(I[0].shape[0]*w/I[0].shape[1]);I=[cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA) for x in I]
while len(I)%cols:I.append(np.zeros_like(I[0]))
cv2.imwrite(out,np.vstack([np.hstack(I[i:i+cols]) for i in range(0,len(I),cols)]))
