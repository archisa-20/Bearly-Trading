from PIL import Image
import os

src = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'public', 'bear-logo.jpg')
dst = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'public', 'bear-logo.png')

print('Source:', src)
print('Destination:', dst)

try:
    with Image.open(src) as im:
        im = im.convert('RGBA')
        im.save(dst)
    print('Conversion succeeded')
except Exception as e:
    print('Conversion failed:', e)
    raise
