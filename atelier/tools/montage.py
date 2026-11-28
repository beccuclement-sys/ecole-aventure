import sys, os, glob
from PIL import Image, ImageDraw
src = sys.argv[1]; out = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; rows = int(sys.argv[4]) if len(sys.argv) > 4 else 2; tw = 300
files = sorted(glob.glob(os.path.join(src, '*.png'))); os.makedirs(out, exist_ok=True)
for old in glob.glob(os.path.join(out, 'm_*.png')): os.remove(old)
per = cols * rows
for i in range(0, len(files), per):
    chunk = files[i:i + per]; ims = [Image.open(f).convert('RGB') for f in chunk]
    th = int(ims[0].height * tw / ims[0].width)
    sheet = Image.new('RGB', (cols * tw, rows * (th + 18)), 'white'); d = ImageDraw.Draw(sheet)
    for j, im in enumerate(ims):
        x = (j % cols) * tw; y = (j // cols) * (th + 18)
        sheet.paste(im.resize((tw, th)), (x, y + 18)); d.text((x + 4, y + 3), os.path.basename(chunk[j])[:-4], fill='black')
        d.rectangle([x, y, x + tw - 1, y + th + 17], outline='#888')
    sheet.save(os.path.join(out, 'm_%02d.png' % (i // per)))
print(len(files), 'images ->', (len(files) + per - 1) // per, 'planches')
