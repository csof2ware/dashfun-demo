from PIL import Image, ImageDraw, ImageFont

# Cria imagem 640x360 (exato para o Telegram)
img = Image.new('RGB', (640, 360), color=(10, 37, 64))
draw = ImageDraw.Draw(img)

# Tenta usar uma fonte grande, se não tiver usa a padrão
try:
    font_large = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    font_small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

# Desenha o texto
draw.text((160, 140), "DashArcade", fill=(255, 255, 255), font=font_large)
draw.text((130, 200), "Web3 Game Hub on Telegram", fill=(0, 212, 255), font=font_small)

# Desenha um "foguete" simples (círculo laranja)
draw.ellipse((280, 50, 360, 130), fill=(255, 107, 53))

# Salva
img.save("assets/dasharcade.png")
print("✅ Imagem 640x360 gerada em assets/dasharcade.png")
