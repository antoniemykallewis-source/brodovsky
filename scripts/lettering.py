"""Rebuild the display lettering as a tiny web font, using fontTools.
These are original outlines. The font ships prebuilt, so Python is optional.
Coordinates are on a 100-unit cap grid with the baseline at the bottom.
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

# The condensed ovals, open counters and upper crossbars echo the geometry
# of the bridge towers. Each tuple sets the black width and outline.
letters = {
 'S': (64, 'M61 19L55 21C51 10 43 4 31 4C19 4 11 11 11 20C11 31 20 35 36 42C54 50 64 57 64 73C64 90 50 102 31 102C15 102 4 94 0 79L6 77C10 89 18 96 32 96C45 96 54 89 54 78C54 67 48 62 28 53C12 46 2 40 2 25C2 9 14 -2 31 -2C46 -2 57 6 61 19Z'),
 'A': (75, 'M0 100L35 0H41L75 100H62L51 67H18L7 100ZM20 61H49L35 19Z'),
 'C': (73, 'M72 23L66 25C62 11 54 4 42 4C24 4 13 21 13 50C13 79 24 96 42 96C55 96 63 88 67 74L73 76C68 93 57 102 40 102C16 102 0 81 0 50C0 19 16 -2 40 -2C56 -2 68 7 72 23Z'),
 'R': (67, 'M0 100V0H29C50 0 63 9 63 26C63 40 54 49 39 52C51 58 56 83 67 100H53C41 80 39 54 26 54H12V100ZM12 48H27C43 48 50 41 50 27C50 13 42 6 27 6H12Z'),
 'M': (90, 'M0 100V0H12L46 81L79 0H90V100H78V19L45 100H41L7 20V100Z'),
 'E': (55, 'M0 100V0H54V6H12V44H47V50H12V94H55V100Z'),
 'N': (70, 'M0 100V0H10L63 79V0H70V100H64L7 15V100Z'),
 'T': (68, 'M0 0H68V6H40V100H28V6H0Z'),
 'O': (81, 'M40.5 -2C65 -2 81 19 81 50S65 102 40.5 102S0 81 0 50S16 -2 40.5 -2ZM40.5 4C23 4 13 21 13 50S23 96 40.5 96S68 79 68 50S58 4 40.5 4Z'),
 'B': (66, 'M0 0H29C49 0 61 8 61 24C61 36 54 43 42 46C58 49 66 57 66 72C66 90 53 100 31 100H0ZM12 44H27C42 44 49 37 49 24C49 12 42 6 28 6H12ZM12 94H30C46 94 53 86 53 72C53 58 45 50 28 50H12Z'),
 'D': (74, 'M0 0H26C57 0 74 19 74 50C74 81 56 100 26 100H0ZM12 94H25C48 94 61 79 61 50C61 21 48 6 25 6H12Z'),
 'V': (76, 'M0 0H13L41 81L69 0H76L41 100H35Z'),
 'K': (68, 'M0 0H12V53L59 0H68L30 42L68 100H53L22 51L12 62V100H0Z'),
 'Y': (77, 'M0 0H14L41 49L69 0H77L44 56V100H32V57Z'),
 'L': (53,'M0 0H12V94H53V100H0Z'),
 'I': (12,'M0 0H12V100H0Z'),
 'U': (70,'M0 0H12V66C12 86 21 95 38 95C54 95 63 85 63 66V0H70V66C70 89 58 102 36 102C13 102 0 90 0 66Z'),
 'P': (63,'M0 0H29C50 0 63 10 63 28C63 46 50 57 29 57H12V100H0ZM12 51H27C43 51 50 43 50 28C50 14 42 6 27 6H12Z'),
 'F': (54,'M0 100V0H54V6H12V46H48V52H12V100Z'),
 'G': (76,'M73 23L67 25C63 11 55 4 42 4C24 4 13 21 13 50C13 79 24 96 43 96C52 96 59 93 64 89V57H43V51H76V91C68 97 56 102 42 102C16 102 0 81 0 50C0 19 16 -2 41 -2C57 -2 69 7 73 23Z'),
 'H': (69,'M0 0H12V44H57V0H69V100H57V50H12V100H0Z'),
 'J': (48,'M48 0V70C48 92 39 102 22 102C13 102 6 99 0 93L4 88C9 93 14 96 21 96C32 96 36 88 36 70V0Z'),
 'Q': (84,'M40.5 -2C65 -2 81 19 81 50C81 72 74 87 61 96L84 111H65L51 101Q46 102 40.5 102C16 102 0 81 0 50S16 -2 40.5 -2ZM40.5 4C23 4 13 21 13 50S23 96 40.5 96Q43 96 45 95L31 84H45L55 91C64 84 68 69 68 50C68 21 58 4 40.5 4Z'),
 'W': (113,'M0 0H13L35 80L56 0H62L85 80L106 0H113L86 100H80L57 22L36 100H30Z'),
 'X': (72,'M0 0H14L39 39L64 0H72L43 45L72 100H58L35 56L8 100H0L31 50Z'),
 'Z': (61,'M0 0H61V5L14 94H61V100H0V95L47 6H0Z'),
 'space': (21,''), 'period':(13,'M0 87H13V100H0Z'),
 'comma':(13,'M0 87H13V99L4 116H0L5 100H0Z'),
 '.notdef':(40,'M0 0H40V100H0ZM5 95H35V5H5Z')
}
glyphs=['.notdef']+[k for k in letters if k!='.notdef']
fb=FontBuilder(1250,isTTF=False)
fb.setupGlyphOrder(glyphs)
cmap={ord(k):k for k in letters if len(k)==1}
cmap.update({32:'space',44:'comma',46:'period'})
fb.setupCharacterMap(cmap)
metrics={}
curves={}
for k,(w,path) in letters.items():
    advance=9.35*(w+12)
    pen=T2CharStringPen(advance,None)
    parse_path(path,TransformPen(pen,(9.35,0,0,-10,56,1000)))
    curves[k]=pen.getCharString()
    metrics[k]=(round(advance),56 if path else 0)
fb.setupCFF('Brodovsky-Lift', {'FamilyName':'Brodovsky Lift','FullName':'Brodovsky Lift','Weight':'Regular'}, curves, {})
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=1125, descent=-125)
fb.setupNameTable({'familyName':'Brodovsky Lift','styleName':'Regular','psName':'Brodovsky-Lift','fullName':'Brodovsky Lift'})
fb.setupOS2(sTypoAscender=1125,sTypoDescender=-125,usWinAscent=1125,usWinDescent=175,sCapHeight=1000)
fb.setupPost()
pairs={'SA':-2,'AC':-3,'RA':-3,'CA':-3,'AT':-9,'TO':-3,'KY':-3,'KO':-3,'RO':-2,'OV':-4,'VO':-4,'VS':-2,'AV':-7,'VA':-7,'TA':-8,'LA':1,'LY':-8,'OT':-3,'TY':1,'LO':-3,'ST':-2,'RT':-3,'AL':1,'Ycomma':-8}
addOpenTypeFeaturesFromString(fb.font,'feature kern { '+' '.join(f'pos {k[0]} {k[1:]} {v*10};' for k,v in pairs.items()) + ' } kern;')
fb.font.flavor='woff'
fb.save(Path(__file__).resolve().parent.parent/'public/type/lift.woff')
