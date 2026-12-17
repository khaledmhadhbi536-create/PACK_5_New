# Corrige les sous-titres incrustés de zied.mp4 par chirurgie de glyphes (même police que l'original)
import sys, subprocess, numpy as np, cv2
src, dst = sys.argv[1], sys.argv[2]
preview = len(sys.argv) > 3
W, H, FPS = 1080, 1920, 24
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True,check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).copy()
def f(t): return int(round(t*FPS))
def yellow(im):
    i = im.astype(int); b, g, r = i[...,0], i[...,1], i[...,2]
    return (g - b > 70) & (r > 120) & (np.abs(r - g) < 70)
def dil(m, k): return cv2.dilate(m.astype(np.uint8), np.ones((k,k),np.uint8)).astype(bool)
Y0, Y1 = 1520, 1680   # bande de la 2e ligne

# glyphe « C » pris dans « CONTRAT » (ligne 1, t=3.6), ramené sur la 2e ligne (dy=+127)
c_src = fr[f(3.6)]
cy = yellow(c_src); cy[:, :250] = False; cy[:, 308:] = False; cy[:1420] = False; cy[1515:] = False
cmo = dil(cy, 9); cmo[:, :247] = False; cmo[:, 312:] = False
cmo &= ~((c_src.astype(int).sum(2) > 330) & ~dil(cy, 3))   # pas de halo clair autour du C
CG = np.zeros((Y1-Y0, W, 3), np.uint8); CM = np.zeros((Y1-Y0, W), bool)
ys, xs = np.nonzero(cmo); ty = ys + 127 - Y0; ok = (ty >= 0) & (ty < Y1-Y0)
CG[ty[ok], xs[ok]] = c_src[ys[ok], xs[ok]]; CM[ty[ok], xs[ok]] = True

def run(win, remove, moves, glyph=None):
    a, b = win
    st = fr[a:b+1, Y0:Y1]
    cnt = [yellow(s).sum() for s in st]; mx = max(cnt)
    M = np.zeros(st.shape[1:3], bool)
    for s, c in zip(st, cnt):
        if c > 0.9*mx: M |= yellow(s)
    Mo = dil(M, 9)                                   # glyphe + contour
    Mfill = dil(cv2.morphologyEx(M.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((35,35),np.uint8)).astype(bool) | M, 17)
    colz = np.zeros_like(M); colz[:, remove[0]-6:remove[1]+6] = True
    R = Mfill & colz
    for (sx0, sx1, dx) in moves:
        sh = np.zeros_like(M); sh[:, sx0+dx:sx1+dx] = Mo[:, sx0:sx1]; R |= sh
    if glyph is not None: R |= glyph[1]
    keep = np.ones_like(M); keep[:, remove[0]:remove[1]] = False
    soft = cv2.GaussianBlur(R.astype(np.float32), (7,7), 0)[...,None]
    for k in range(a, b+1):
        s = fr[k, Y0:Y1].copy()
        base = cv2.inpaint(s, Mfill.astype(np.uint8)*255, 7, cv2.INPAINT_TELEA)
        out = s.copy(); out[R] = base[R]
        kk = Mo & R & keep; out[kk] = s[kk]                       # contours des lettres voisines
        for (sx0, sx1, dx) in moves:
            m = np.zeros_like(M); m[:, sx0:sx1] = Mo[:, sx0:sx1]
            yy, xx = np.nonzero(m); out[yy, xx+dx] = s[yy, xx]
        if glyph is not None:
            al = min(1.0, yellow(s).sum()/mx)
            yy, xx = np.nonzero(glyph[1])
            out[yy, xx] = (al*glyph[0][yy, xx] + (1-al)*out[yy, xx]).astype(np.uint8)
        fr[k, Y0:Y1] = (soft*out + (1-soft)*s).astype(np.uint8)

# DEUTSHELEHRER -> DEUTSCHLEHRER : H (448-508) glisse sur l'emplacement du E (507), C posé en 450
run((f(2.40), f(3.25)), remove=(445, 573), moves=[(445, 511, 59)],
    glyph=(np.roll(CG, 195, axis=1), np.roll(CM, 195, axis=1)))
# FAMILIALE ? -> FAMILIAL ? : e (688-744) retiré, « ? » rapproché
run((f(7.38), f(8.80)), remove=(686, 830), moves=[(752, 830, -61)])

if preview:
    for t in (2.5, 3.0, 7.45, 8.2):
        cv2.imwrite(f'{dst}_{t}.png', fr[f(t), 1380:1700])
    sys.exit()
p = subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-',
    '-c:v','libx264','-crf','12','-preset','slow','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',dst], stdin=subprocess.PIPE)
p.stdin.write(fr.tobytes()); p.stdin.close(); p.wait(); print('ok', dst)
