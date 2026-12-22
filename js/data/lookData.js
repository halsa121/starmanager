/* Danh mục tạo hình: tóc, màu nhuộm, trang phục, phụ kiện, biểu cảm, tư thế, đội hình.
   Mỗi dòng: "tên gốc|tên hiển thị|thông số vẽ" (thông số do js/sprites/lookRenderer.js đọc).
   Tên gốc là khóa lưu trong bản lưu; người chơi chỉ thấy tên hiển thị. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const L = (D.LOOK = {});
  /* "sl=short d=btn,pkt over" → { sl:'short', d:Set(btn,pkt), over:true } */
  const parse = (L.parse = function (str) {
    const o = { d: {} };
    (str || '').trim().split(/\s+/).filter(Boolean).forEach((t) => {
      const i = t.indexOf('=');
      if (i < 0) { o[t] = true; return; }
      const k = t.slice(0, i), v = t.slice(i + 1);
      if (k === 'd') v.split(',').forEach((x) => (o.d[x] = 1));
      else o[k] = v !== '' && !isNaN(v) ? Number(v) : v;
    });
    return o;
  });
  const list = (txt) => txt.trim().split('\n').map((x) => { const [id, name, spec] = x.trim().split('|'); return { id, name, spec: spec || '', p: null }; });
  const reg = (cat, items, extra) => { L[cat] = (L[cat] || []).concat(items.map((x) => Object.assign(x, extra))); };

  /* ===================== TÓC NỮ ===================== */
  reg('hairF', list(`
Bob cut|Tóc bob|b=str L=52
Blunt bob|Bob đuôi bằng|b=str L=51 tip=blunt w=1 bg=Blunt_bangs
French bob|Bob kiểu Pháp|b=str L=47 tip=c bg=Full_straight_bangs
Italian bob|Bob kiểu Ý|b=wave L=54 w=2 tip=c bg=Side_part
A-line bob|Bob chữ A|b=str L=54 tip=aline bg=Center_part
Inverted bob|Bob vát ngược|b=str L=52 tip=inv bg=Side-swept_bangs
Asymmetrical bob|Bob lệch|b=str L=52 tip=asym bg=Side_part
Wavy bob|Bob gợn sóng|b=wave L=53 w=1 bg=Curtain_bangs
Curly bob|Bob xoăn|b=curl L=51 w=3 bg=Curly_bangs
Shaggy bob|Bob tỉa rối|b=layer L=52 tip=choppy bg=Choppy_bangs
Long bob|Bob dài|b=str L=59 bg=Center_part
Short layered cut|Tóc ngắn tỉa tầng|b=layer L=49 tip=choppy
Mushroom cut|Tóc nấm|b=str L=42 w=2 tip=c bg=Arch_bangs
Short wolf cut|Wolf cut ngắn|b=layer L=56 tip=thin w=1 bg=Curtain_bangs
Short mullet|Mullet ngắn|b=mul L=57 tip=thin bg=Choppy_bangs
Tomboy cut|Tóc tomboy|b=none side=36 bg=Side-swept_bangs
Shoulder-length straight|Thẳng ngang vai|b=str L=57
Shoulder-length wavy|Gợn sóng ngang vai|b=wave L=58 bg=Curtain_bangs
Collarbone cut|Tóc ngang xương quai xanh|b=str L=61 tip=c
Hush cut|Hush cut|b=layer L=66 tip=thin bg=Curtain_bangs
Medium layered cut|Lửng tỉa tầng|b=layer L=65 tip=choppy
C-curl medium hair|Lửng uốn cụp chữ C|b=str L=64 tip=c w=1
S-curl medium hair|Lửng uốn chữ S|b=wave L=66 tip=c w=1
Flipped-out ends|Đuôi tóc vểnh ra ngoài|b=str L=60 tip=flip bg=Side_part
Medium shag cut|Shag lửng|b=layer L=63 w=2 tip=choppy bg=Choppy_bangs
Medium wolf cut|Wolf cut lửng|b=layer L=68 w=1 tip=thin bg=Bottleneck_bangs
Butterfly cut|Tóc cánh bướm|b=butter L=78 w=2 tip=c bg=Curtain_bangs
Octopus cut|Tóc bạch tuộc|b=octo L=76 tip=thin bg=Wispy_bangs
Jellyfish cut|Tóc con sứa|b=jelly L=84 tip=thin bg=Blunt_bangs
Long straight hair|Tóc dài thẳng|b=str L=88
Sleek glass hair|Tóc thẳng bóng như gương|b=str L=88 tip=blunt gloss bg=Center_part
Long layered hair|Tóc dài tỉa tầng|b=layer L=86 tip=u bg=Curtain_bangs
Feathered hair|Tóc tỉa lông vũ|b=layer L=80 w=2 tip=flip bg=Side_part
U-cut long hair|Tóc dài đuôi chữ U|b=str L=90 tip=u
V-cut long hair|Tóc dài đuôi chữ V|b=str L=94 tip=v
Blunt long hair|Tóc dài đuôi bằng|b=str L=86 tip=blunt bg=Full_straight_bangs
Hime cut|Tóc công chúa Nhật|b=str L=92 tip=blunt hime bg=Blunt_bangs
Long wolf cut|Wolf cut dài|b=layer L=82 w=1 tip=thin bg=Curtain_bangs
Long wavy hair|Tóc dài gợn sóng|b=wave L=88 w=1
Loose beach waves|Sóng biển buông lơi|b=wave L=82 w=2 per=11 tip=choppy bg=Center_part
Mermaid waves|Sóng nàng tiên cá|b=wave L=96 w=2 per=8 bg=Center_part
Hollywood waves|Sóng Hollywood|b=wave L=76 w=3 per=14 gloss bg=Side_part
Big bouncy curls|Xoăn lọn to bồng|b=curl L=80 w=3 per=10 bg=Side-swept_bangs
Spiral curls|Xoăn lò xo|b=curl L=82 w=2 per=5 bg=Curly_bangs
Hippie perm|Uốn hippie|b=crimp L=80 w=4 bg=Center_part
Crimped hair|Tóc dập xù|b=crimp L=84 w=2 bg=Center_part
Tight curly hair|Xoăn tít|b=coil L=62 w=5 bg=Curly_bangs
Afro hair|Tóc afro|b=afro L=46 w=8 bg=Curly_bangs
High ponytail|Đuôi ngựa cao|b=none up=pony y=8 len=46
Sleek high ponytail|Đuôi ngựa cao vuốt bóng|b=none up=pony y=7 len=58 thin gloss bg=Slicked_back
Low ponytail|Đuôi ngựa thấp|b=none up=pony y=40 len=34 bg=Center_part
Mid ponytail|Đuôi ngựa ngang|b=none up=pony y=24 len=40 bg=Curtain_bangs
Side ponytail|Đuôi ngựa lệch bên|b=none up=sidepony y=30 len=42 bg=Side-swept_bangs
Bubble ponytail|Đuôi ngựa bong bóng|b=none up=pony y=8 len=56 bubble bg=Slicked_back
Wavy ponytail|Đuôi ngựa gợn sóng|b=none up=pony y=10 len=50 wavy bg=Curtain_bangs
Twin tails|Hai bím cao|b=none up=twin y=17 len=54
Low twin tails|Hai bím thấp|b=none up=twin y=44 len=34 bg=Center_part
Half-up half-down|Buộc nửa đầu|b=str L=84 up=tie bg=Curtain_bangs
Half-up high ponytail|Nửa đầu đuôi ngựa cao|b=str L=82 up=pony y=8 len=24
Half-up twin tails|Nửa đầu hai bím|b=str L=80 up=twin y=14 len=26 thin
Half-up bun|Nửa đầu búi|b=wave L=78 up=bun y=9 r=6
Half-up space buns|Nửa đầu hai búi tròn|b=str L=76 up=buns y=11 r=6
Half-up ribbon bow|Nửa đầu thắt nơ|b=wave L=82 up=bow
High bun|Búi cao|b=none up=bun y=8 r=8
Messy bun|Búi rối|b=none up=bun y=9 r=9 messy bg=Wispy_bangs
Sleek low bun|Búi thấp vuốt bóng|b=none up=lowbun r=8 gloss bg=Center_part
Ballerina bun|Búi múa ba lê|b=none up=bun y=9 r=7 band bg=Slicked_back
Space buns|Hai búi tròn|b=none up=buns y=11 r=8
Low double buns|Hai búi thấp|b=none up=buns y=44 r=7 bg=Center_part
Spiky bun|Búi tua nhọn|b=none up=bun y=10 r=6 spiky bg=Side_part
Chignon|Búi chignon|b=none up=lowbun r=10 swirl bg=Side-swept_bangs
French twist|Búi xoắn kiểu Pháp|b=none up=twist bg=Slicked_back
Braided bun|Búi tết|b=none up=bun y=9 r=9 braid bg=Wispy_bangs
Claw clip updo|Vấn tóc kẹp càng cua|b=none up=claw bg=Curtain_bangs
Hairpin updo|Vấn tóc cài trâm|b=none up=pinup bg=Side_part
Beehive updo|Búi tổ ong|b=none up=beehive bg=Side-swept_bangs
Single back braid|Tết một bím sau lưng|b=none up=braid1 len=52 bg=Center_part
Single side braid|Tết một bím lệch|b=none up=braidside len=46 bg=Side-swept_bangs
Twin braids|Tết hai bím|b=none up=braid2 y=42 len=42
French braid|Tết kiểu Pháp|b=none up=braid1 len=46 crownbr bg=Slicked_back
Double French braids|Tết đôi kiểu Pháp|b=none up=braid2 y=40 len=40 crownbr bg=Center_part
Dutch braid|Tết kiểu Hà Lan|b=none up=braid1 len=50 crownbr fat bg=Slicked_back
Boxer braids|Tết đôi boxer|b=none up=braid2 y=40 len=46 crownbr fat bg=Slicked_back
Fishtail braid|Tết đuôi cá|b=none up=braidside len=50 fish bg=Curtain_bangs
Waterfall braid|Tết thác nước|b=wave L=82 up=band style=fall bg=Side_part
Crown braid|Tết vương miện|b=none up=band style=crown bg=Center_part
Milkmaid braids|Tết quấn cô gái vắt sữa|b=none up=band style=milk bg=Wispy_bangs
Half-up braided|Nửa đầu tết bím|b=wave L=82 up=band style=half bg=Curtain_bangs
Bubble braids|Hai bím bong bóng|b=none up=twin y=36 len=48 bubble bg=Center_part
Ribbon braid|Tết đan ruy băng|b=none up=braid2 y=42 len=44 ribbon bg=Curtain_bangs
Box braids|Tết box braids|b=strands L=88 sw=3 bg=Center_part
Cornrows|Tết sát da đầu|b=strands L=74 sw=3 rows bg=Slicked_back
Knotless braids|Tết knotless|b=strands L=94 sw=2 bg=Side_part
Boho braids|Tết boho|b=strands L=88 sw=3 loose bg=Center_part
Senegalese twists|Xoắn thừng Senegal|b=strands L=86 sw=3 twist bg=Center_part
Dreadlocks|Tóc dreadlocks|b=strands L=78 sw=4 dread bg=Center_part`));

  reg('bangs', list(`
Wispy bangs|Mái thưa|
Blunt bangs|Mái bằng|
Full straight bangs|Mái ngố dày|
Curtain bangs|Mái bay|
Side-swept bangs|Mái chéo|
Choppy bangs|Mái tỉa so le|
Curly bangs|Mái xoăn|
Arch bangs|Mái vòm|
Bottleneck bangs|Mái cổ chai|
Center part|Rẽ ngôi giữa|
Side part|Rẽ ngôi lệch|
Slicked back|Vuốt ngược ra sau|`));

  /* ===================== TÓC NAM ===================== */
  reg('hairM', list(`
Buzz cut|Đầu đinh|v=0 f=1 g=line stub
Induction cut|Cạo sát|v=0 f=4 g=line stub thin
Burr cut|Húi cua sát|v=0 f=2 g=line stub
Butch cut|Húi cua đều|v=1 f=1 g=line stub
Crew cut|Crew cut|v=2 f=2 g=up
High and tight|Kiểu lính cao gọn|v=2 f=4 g=line
Caesar cut|Caesar cut|v=1 f=2 g=caesar
French crop|French crop|v=2 f=3 g=crop
Textured crop|Crop tạo kết cấu|v=3 f=3 g=crop messy
Ivy League|Ivy League|v=2 f=1 g=side
Flat top|Đầu bằng|v=6 f=3 g=line flat
Undercut|Undercut|v=4 f=4 g=side
Disconnected undercut|Undercut tách tầng|v=6 f=4 g=side gap
Slicked back|Vuốt ngược|v=2 f=1 g=slick
Pompadour|Pompadour|v=8 f=1 g=pomp
Modern pompadour|Pompadour hiện đại|v=7 f=3 g=pomp messy
Quiff|Quiff|v=6 f=1 g=quiff
Textured quiff|Quiff tạo kết cấu|v=7 f=2 g=quiff messy
Side part|Rẽ ngôi lệch|v=3 f=0 g=side
Hard part|Rẽ ngôi cạo vạch|v=3 f=3 g=side cut
Comb over|Chải lệch|v=4 f=2 g=comb
Faux hawk|Faux hawk|v=7 f=2 g=up hawk=6
Mohawk|Mohawk|v=11 f=5 g=line hawk=3
Spiky hair|Tóc dựng nhọn|v=5 f=0 g=up spike
Taper fade|Taper fade|v=3 f=1 g=side wave
Low fade|Fade thấp|v=3 f=1 g=crop
Mid fade|Fade vừa|v=3 f=2 g=quiff
High fade|Fade cao|v=4 f=4 g=crop
Skin fade|Fade sát da|v=4 f=5 g=quiff
Drop fade|Drop fade|v=3 f=3 g=comb drop
Burst fade|Burst fade|v=5 f=3 g=up burst curl
Temple fade|Fade thái dương|v=3 f=1 g=line temple curl
Two-block cut|Two-block|v=3 f=2 g=fringe
Comma hair|Mái dấu phẩy|v=4 f=0 g=comma
Curtain hair|Mái 5/5|v=3 f=0 g=curtain
Dandy cut|Dandy cut|v=4 f=1 g=dandy
Shadow perm|Uốn shadow perm|v=4 f=0 g=fringe wave
As perm|Uốn as perm|v=4 f=0 g=as wave
Leaf cut|Leaf cut|v=3 f=0 g=leaf b=nape
Guile cut|Guile cut|v=4 f=0 g=guile
Short layered cut|Ngắn tỉa tầng|v=3 f=0 g=choppy
Messy fringe|Mái rối|v=4 f=0 g=choppy messy
Side-swept fringe|Mái vuốt chéo|v=3 f=0 g=swept
Bowl cut|Tóc úp tô|v=2 f=1 g=bowl
Short mullet|Mullet ngắn|v=3 f=1 g=choppy b=mul
Modern mullet|Mullet hiện đại|v=4 f=2 g=curtain b=mul long
Wolf cut|Wolf cut|v=4 f=0 g=curtain b=mul messy long
Curly fringe|Mái xoăn|v=5 f=1 g=curly curl
Short wavy hair|Ngắn gợn sóng|v=4 f=0 g=side wave
Fluffy curls|Xoăn bông xù|v=6 f=0 g=curly curl wide
Curly taper fade|Xoăn taper fade|v=5 f=2 g=curly curl
Broccoli cut|Tóc bông cải|v=7 f=3 g=curly curl wide
Short afro|Afro ngắn|v=6 f=0 g=line coil wide
Afro taper fade|Afro taper fade|v=7 f=2 g=line coil
Sponge twists|Xoắn bọt biển|v=5 f=3 g=line tw
Cornrows|Tết sát da đầu|v=1 f=1 g=line rows
Box braids|Tết box braids|v=3 f=1 g=curtain br b=strands
Short dreadlocks|Dreadlocks ngắn|v=5 f=2 g=choppy dread`));

  /* ===================== MÀU NHUỘM ===================== */
  reg('hairColor', list(`
Jet black|Đen tuyền|#1C181E
Natural black|Đen tự nhiên|#2B2429
Soft black|Đen mềm|#3A3035
Blue black|Đen ánh xanh|#1F2740
Charcoal black|Đen than|#33333A
Espresso black|Đen espresso|#2E211E
Dark brown|Nâu đậm|#4A3027
Chocolate brown|Nâu sô-cô-la|#5B3826
Espresso brown|Nâu espresso|#44302A
Mocha brown|Nâu mocha|#6E4C3C
Chestnut brown|Nâu hạt dẻ|#7D4A32
Hazelnut brown|Nâu hạt phỉ|#8E6242
Ash brown|Nâu tro|#7D6E64
Mushroom brown|Nâu nấm|#8C7D72
Matte brown|Nâu lì|#6F5D4C
Milk tea brown|Nâu trà sữa|#B08F74
Caramel brown|Nâu caramel|#A86B3C
Honey brown|Nâu mật ong|#B5803F
Golden brown|Nâu vàng|#A97B3A
Cinnamon brown|Nâu quế|#9A5432
Mahogany brown|Nâu gỗ gụ|#6B2F2A
Auburn|Nâu đỏ auburn|#8A3B26
Bronze brown|Nâu đồng|#8C5E33
Rose brown|Nâu hồng|#9A6560
Warm brown|Nâu ấm|#845236
Cool brown|Nâu lạnh|#64524E
Platinum blonde|Vàng bạch kim|#F2EAD2
Icy blonde|Vàng băng|#EDEBE4
Bleach blonde|Vàng tẩy|#F7E9A8
Ash blonde|Vàng tro|#CDBFA4
Beige blonde|Vàng be|#DCC6A0
Pearl blonde|Vàng ngọc trai|#EBDCCB
Cream blonde|Vàng kem|#F3DFB4
Champagne blonde|Vàng sâm panh|#EBCFA0
Butter blonde|Vàng bơ|#F6D87E
Golden blonde|Vàng óng|#EBB94C
Honey blonde|Vàng mật ong|#DDA44A
Sandy blonde|Vàng cát|#CFAE7A
Dirty blonde|Vàng sẫm|#B0925F
Caramel blonde|Vàng caramel|#CF9454
Strawberry blonde|Vàng dâu|#EBA77C
Bronde|Nâu vàng bronde|#A9835A
Ginger|Cam gừng|#D9713A
Copper red|Đỏ đồng|#B9502C
Copper orange|Cam đồng|#D86B2E
Cinnamon red|Đỏ quế|#A5432E
Burgundy|Đỏ burgundy|#6E1F33
Wine red|Đỏ rượu vang|#7E2338
Cherry red|Đỏ anh đào|#B71F35
Crimson red|Đỏ thẫm|#C62A3A
Ruby red|Đỏ ruby|#A8173F
Velvet red|Đỏ nhung|#8F1A2A
Fire engine red|Đỏ cứu hỏa|#E3262B
Coral orange|Cam san hô|#FF7E5F
Apricot|Cam mơ|#F9B27C
Peach orange|Cam đào|#FFB08A
Tangerine|Cam quýt|#F98A2B
Burnt orange|Cam cháy|#C65A22
Sunset orange|Cam hoàng hôn|#F96A42
Neon orange|Cam neon|#FF7A1A
Pastel pink|Hồng pastel|#F9C3D2
Baby pink|Hồng em bé|#F9CFDB
Blush pink|Hồng má|#EFB0B4
Cotton candy pink|Hồng kẹo bông|#FFAFD6
Bubblegum pink|Hồng kẹo cao su|#FF8CC0
Peach pink|Hồng đào|#FFAE9F
Salmon pink|Hồng cá hồi|#F98F85
Rose gold|Vàng hồng|#DDA08F
Dusty pink|Hồng khói|#C9929C
Mauve pink|Hồng mauve|#C587A8
Berry pink|Hồng dâu rừng|#B93A72
Hot pink|Hồng đậm|#FF4C9B
Fuchsia|Hồng cánh sen|#E0359B
Magenta|Đỏ tím magenta|#CC2A8A
Neon pink|Hồng neon|#FF3FA4
Lavender|Tím oải hương|#C6B3EA
Lilac|Tím tử đinh hương|#CBA6DA
Pastel purple|Tím pastel|#D3BDF2
Periwinkle|Tím dừa cạn|#A3A6EA
Dusty purple|Tím khói|#8F7A9C
Smoke violet|Tím khói đậm|#6F5F85
Orchid|Tím lan|#C06FCB
Amethyst|Tím thạch anh|#9A64C9
Grape purple|Tím nho|#6B3A8F
Plum|Tím mận|#6E2F5E
Eggplant|Tím cà|#462544
Deep violet|Tím violet đậm|#4B2A86
Royal purple|Tím hoàng gia|#6538A8
Indigo|Chàm|#3B3A8C
Ultraviolet|Tím cực tím|#6A35D8
Neon purple|Tím neon|#A63BFF
Midnight blue|Xanh nửa đêm|#1E2A52
Navy blue|Xanh navy|#263868
Denim blue|Xanh denim|#4A6890
Steel blue|Xanh thép|#5C7F9E
Slate blue|Xanh đá phiến|#5F6F8F
Baby blue|Xanh em bé|#B8DDF6
Pastel blue|Xanh dương pastel|#ACCDF2
Sky blue|Xanh da trời|#7FC2F0
Ice blue|Xanh băng|#D2ECF6
Cobalt blue|Xanh coban|#2F55C0
Royal blue|Xanh hoàng gia|#3557D6
Sapphire blue|Xanh lam ngọc|#234CA0
Electric blue|Xanh điện|#2A7BFF
Ocean blue|Xanh đại dương|#2F86B8
Aqua|Xanh nước|#5FD8E4
Cyan|Xanh lơ|#2FC7E0
Turquoise|Xanh ngọc lam|#35C2B6
Teal|Xanh mòng két|#23868A
Mint green|Xanh bạc hà|#A9E6CC
Pastel green|Xanh lá pastel|#BCE6B4
Seafoam green|Xanh bọt biển|#8FD9C0
Sage green|Xanh xô thơm|#A3B596
Ash green|Xanh rêu tro|#82907E
Matcha green|Xanh matcha|#A8B968
Olive green|Xanh ô liu|#77793A
Moss green|Xanh rêu|#5E7040
Forest green|Xanh rừng|#2F5F3E
Emerald green|Xanh ngọc lục bảo|#1F8F62
Jade green|Xanh ngọc bích|#3FA67E
Peacock green|Xanh lông công|#127A74
Dark teal|Xanh mòng két đậm|#17525A
Lime green|Xanh chanh|#A8DB3F
Neon green|Xanh lá neon|#5BF24A
Snow white|Trắng tuyết|#F7F7FA
Pure white|Trắng tinh|#FFFFFF
Icy white|Trắng băng|#EDF4F8
Opal white|Trắng opal|#F0EAF2
Metallic silver|Bạc kim loại|#BFC4CC metal
Platinum silver|Bạc bạch kim|#D9DADF
Silver gray|Xám bạc|#B5B8C0
Pearl gray|Xám ngọc trai|#CFCBD0
Ash gray|Xám tro|#9FA09F
Smoke gray|Xám khói|#7F7F88
Slate gray|Xám đá phiến|#667080
Titanium gray|Xám titan|#878B90
Gunmetal gray|Xám súng|#474C55 metal
Charcoal gray|Xám than|#494A50
Pastel yellow|Vàng pastel|#FBEFA6
Lemon yellow|Vàng chanh|#F9E34B
Canary yellow|Vàng hoàng yến|#FFE03A
Sunflower yellow|Vàng hướng dương|#F9BE1E
Mustard yellow|Vàng mù tạt|#CF9F27
Neon yellow|Vàng neon|#EFFB2B
Rainbow|Cầu vồng|#FF8FA8 fx=rainbow
Holographic|Hologram|#D8E6F8 fx=holo
Oil slick|Vệt dầu loang|#3A3350 fx=oil
Opal|Ánh opal|#EEE6F2 fx=opal
Galaxy|Dải ngân hà|#2F2A5C fx=galaxy`));

  reg('dye', list(`
Solid color|Một màu|
Ombre|Ombre|
Sombre|Sombre nhẹ|
Reverse ombre|Ombre ngược|
Color melt|Tan màu|
Root shadow|Chân tóc đổ bóng|
Root smudge|Chân tóc nhòe|
Root melt|Chân tóc tan màu|
Ghost roots|Chân tóc sáng|
Dip-dye tips|Nhúng màu đuôi|
Frosted tips|Đầu ngọn phủ sương|
Highlights|Highlight|
Lowlights|Lowlight|
Babylights|Babylight li ti|
Ribbon highlights|Highlight dải ruy băng|
Chunky highlights|Highlight mảng to|
Balayage|Balayage|
Foilayage|Foilayage|
Airtouch|Airtouch|
Teasylights|Teasylight|
Flamboyage|Flamboyage|
Tortoiseshell|Đồi mồi|
Calico hair|Mèo tam thể|
Money piece|Hai lọn trước mặt|
Peekaboo highlights|Màu ẩn peekaboo|
Earloop color|Nhuộm quanh vành tai|
Bangs dye|Nhuộm riêng mái|
Underdye|Nhuộm lớp dưới|
Two-tone hair|Hai tông trên dưới|
Split-dye|Nhuộm chia đôi|
Color blocking|Mảng màu khối|
Skunk stripe|Sọc chồn hôi|
Halo color|Vòng hào quang|
Rainbow hair|Tóc cầu vồng|
Hidden rainbow|Cầu vồng ẩn|
Holographic hair|Tóc hologram|
Opal hair|Tóc ánh opal|
Oil slick hair|Tóc dầu loang|
Galaxy hair|Tóc ngân hà|
Sunset hair|Tóc hoàng hôn|
Tie-dye hair|Tóc tie-dye|
Sand art hair|Tóc tranh cát|
Raccoon tails|Đuôi gấu mèo|
Leopard print hair|Tóc da báo|
Checkerboard hair|Tóc ô cờ|
Pixel hair|Tóc pixel|
Stencil hair|Tóc in khuôn|`));

  /* ===================== ÁO NỮ ===================== */
  reg('topF', list(`
T-shirt|Áo thun|sl=short nk=crew c=Pure_white
Oversized T-shirt|Áo thun rộng|sl=elbow nk=crew ft=over ln=tunic c=Mint_green
Baby tee|Áo baby tee|sl=cap nk=crew ft=slim ln=crop c=Pastel_pink d=heart
Graphic tee|Áo thun in hình|sl=short nk=crew d=gfx c=Cream
Boxy tee|Áo thun dáng hộp|sl=elbow nk=crew ft=over ln=waist c=Light_gray
Ringer tee|Áo thun viền cổ|sl=short nk=crew d=ringer c=Pure_white c2=Crimson_red
Raglan shirt|Áo raglan|sl=tq nk=crew d=raglan c=Pure_white c2=Navy_blue
Polo shirt|Áo polo|sl=short nk=polo c=Baby_blue
Henley shirt|Áo henley|sl=long nk=henley c=Beige
Long-sleeve top|Áo dài tay|sl=long nk=crew ft=slim c=Lavender
Bodysuit|Áo liền thân|sl=long nk=sq ft=slim ln=body c=Jet_black
Tunic|Áo tunic|sl=tq nk=v ln=tunic c=Peach
Button-down shirt|Sơ mi cài nút|sl=long nk=shirt d=btn c=Pure_white
Oversized shirt|Sơ mi rộng|sl=long nk=shirt d=btn,pkt ft=over ln=tunic c=Sky_blue
Oxford shirt|Sơ mi oxford|sl=long nk=shirt d=btn,pkt c=Baby_blue
Flannel shirt|Sơ mi flannel|sl=long nk=shirt d=btn,pkt ft=over pt=Plaid c=Crimson_red c2=Jet_black
Denim shirt|Sơ mi denim|sl=long nk=shirt d=btn,pkt,stitch c=Sky_blue pt=Denim_wash
Silk blouse|Áo kiểu lụa|sl=long nk=v sv=bell d=sheen c=Ivory
Chiffon blouse|Áo voan|sl=long nk=v sv=lan d=sheer c=Pastel_pink
Puff sleeve top|Áo tay bồng|sl=short sv=puff nk=sq c=Butter_yellow
Peplum top|Áo peplum|sl=short nk=crew ft=slim d=pep c=Coral
Wrap top|Áo vạt quấn|sl=tq nk=dv ft=slim d=wrap c=Burgundy
Babydoll top|Áo babydoll|sl=short sv=puff nk=sq d=baby c=Lilac
Peasant blouse|Áo nông dân|sl=long sv=lan nk=boat d=smock,tie c=Cream
Bow-tie blouse|Áo cổ nơ|sl=long sv=lan nk=shirt d=bow,btn c=Pure_white c2=Jet_black
Ruffle blouse|Áo bèo nhún|sl=long nk=mock d=ruffront c=Ivory
Lace top|Áo ren|sl=tq nk=crew ft=slim d=lace c=Pure_white
Smocked top|Áo chun nhún|sl=short sv=puff nk=sq ft=slim d=smock ln=waist c=Mint_green
Cowl neck top|Áo cổ đổ|sl=0 nk=cowl ft=slim d=sheen c=Emerald_green
Boat neck top|Áo cổ thuyền|sl=long nk=boat ft=slim pt=Horizontal_stripes c=Pure_white c2=Navy_blue
Batwing top|Áo cánh dơi|sl=tq sv=bat nk=boat c=Plum
Tank top|Áo ba lỗ|sl=0 nk=scoop c=Pure_white
Ribbed tank top|Áo ba lỗ gân|sl=0 nk=scoop ft=slim d=rib c=Beige
Racerback tank|Áo ba lỗ thể thao|sl=0 nk=rac ft=slim c=Neon_pink
Camisole|Áo hai dây|sl=0 nk=cami ft=slim d=lacehem c=Sky_blue
Crop top|Áo croptop|sl=short nk=crew ft=slim ln=crop c=Jet_black
Tube top|Áo ống|sl=0 nk=tube ft=slim ln=waist c=Coral
Bandeau top|Áo quây ngang ngực|sl=0 nk=tube ft=slim ln=bra d=knot c=Teal
Halter top|Áo yếm cổ|sl=0 nk=hal ft=slim ln=waist c=Crimson_red
Off-the-shoulder top|Áo trễ vai|sl=short nk=off d=ruftop c=Pure_white
One-shoulder top|Áo lệch vai|sl=0 nk=one ft=slim ln=waist c=Cobalt_blue
Cold-shoulder top|Áo hở vai|sl=elbow nk=crew sv=cold c=Lavender
Corset top|Áo corset|sl=0 nk=sweet ft=slim ln=waist d=corset c=Wine_red
Bustier top|Áo bustier|sl=0 nk=sweet ft=slim ln=crop d=cups,sheen c=Jet_black
Bralette top|Áo bralette|sl=0 nk=cami ft=slim ln=bra d=lace c=Lilac
Backless top|Áo hở lưng|sl=0 nk=hal ft=slim ln=crop d=tieback c=Metallic_silver
Cutout top|Áo khoét eo|sl=long nk=mock ft=slim d=cut ln=waist c=Jet_black
Mesh top|Áo lưới|sl=long nk=crew ft=slim d=mesh c=Jet_black
Asymmetrical top|Áo vạt lệch|sl=short nk=v d=asym c=Charcoal_gray
Knit sweater|Áo len|sl=long nk=crew d=knit,cuff c=Peach
Turtleneck sweater|Áo len cổ lọ|sl=long nk=turtle ft=slim d=rib c=Chocolate_brown
Mock neck top|Áo cổ cao thấp|sl=long nk=mock ft=slim c=Teal
V-neck sweater|Áo len cổ tim|sl=long nk=v d=knit,cuff,trim c=Navy_blue c2=Pure_white
Cable knit sweater|Áo len vặn thừng|sl=long nk=crew ft=over d=cable,cuff c=Cream
Sweater vest|Gile len|sl=0 nk=v d=cable,cuff,inner c=Mustard_yellow c2=Pure_white pt=Argyle
Cardigan|Áo cardigan|sl=long nk=dv d=btn,knit,cuff,inner c=Pastel_pink c2=Pure_white
Cropped cardigan|Cardigan ngắn|sl=long nk=v ft=slim ln=crop d=btn,knit,cuff c=Mint_green
Chunky cardigan|Cardigan len dày|sl=long nk=dv ft=over ln=tunic d=btn,cable,cuff,inner,pkt2 c=Camel_brown c2=Pure_white
Hoodie|Áo hoodie|sl=long nk=hood ft=over d=kanga,cuff c=Lavender
Zip-up hoodie|Hoodie khóa kéo|sl=long nk=hood ft=over d=zip,kanga,cuff c=Charcoal_gray
Crewneck sweatshirt|Áo nỉ cổ tròn|sl=long nk=crew ft=over d=cuff,gfx c=Light_gray
Half-zip pullover|Áo chui khóa nửa ngực|sl=long nk=mock d=half,cuff c=Forest_green
Fleece pullover|Áo nỉ lông cừu|sl=long nk=mock ft=over d=half,fleece,pkt c=Cream`));
  reg('jacketF', list(`
Blazer|Áo blazer|sl=long nk=lapel d=btn1,pkt2 ln=hip c=Beige
Cropped blazer|Blazer ngắn|sl=long nk=lapel ln=crop d=btn1 c=Pastel_pink
Oversized blazer|Blazer rộng|sl=long nk=lapel ft=over ln=tunic d=btn1,pkt2 c=Charcoal_gray
Denim jacket|Áo khoác jean|sl=long nk=collar ln=waist d=btn,stitch,pkt4 pt=Denim_wash c=Cobalt_blue
Leather jacket|Áo khoác da|sl=long nk=collar ln=waist d=zip,sheen c=Jet_black
Bomber jacket|Áo bomber|sl=long nk=rib ln=waist ft=over d=zip,cuff c=Olive_green
Varsity jacket|Áo varsity|sl=long nk=rib ln=waist ft=over d=btn,cuff,raglan,patch,trim c=Crimson_red c2=Cream
Tweed jacket|Áo khoác tweed|sl=long nk=open ln=waist d=btn,trim,pkt4 pt=Houndstooth c=Ivory c2=Jet_black
Trench coat|Áo măng tô|sl=long nk=lapel ln=long d=db,belt,epau c=Khaki
Wool coat|Áo khoác dạ|sl=long nk=lapel ln=long d=btn c=Camel_brown
Puffer jacket|Áo phao|sl=long nk=high ft=over ln=hip d=puffy,zip c=Pastel_pink
Windbreaker|Áo gió|sl=long nk=high ft=over d=zip,block c=Teal c2=Pure_white
Bolero shrug|Áo bolero|sl=tq nk=open ln=bra c=Pure_white d=lacehem
Kimono cardigan|Áo khoác kimono|sl=tq sv=bell nk=open ln=long pt=Floral_print c=Burgundy c2=Pastel_pink`));

  /* ===================== CHÂN VÁY, ĐẦM, QUẦN NỮ ===================== */
  reg('bottomF', list(`
Mini skirt|Chân váy ngắn|k=skirt L=88 F=12 c=Jet_black
Micro mini skirt|Chân váy siêu ngắn|k=skirt L=84 F=12 d=belt c=Pastel_pink
Midi skirt|Chân váy midi|k=skirt L=101 F=14 c=Beige
Maxi skirt|Chân váy maxi|k=skirt L=111 F=17 c=Burgundy
A-line skirt|Chân váy chữ A|k=skirt L=93 F=17 c=Camel_brown
Pencil skirt|Chân váy bút chì|k=skirt L=98 F=9 s=pencil c=Charcoal_gray
Pleated skirt|Chân váy xếp ly|k=skirt L=92 F=17 d=pleat c=Navy_blue
Tennis skirt|Chân váy tennis|k=skirt L=86 F=17 d=pleat,hemline c=Pure_white c2=Navy_blue
Box-pleated skirt|Chân váy ly hộp|k=skirt L=91 F=16 d=box pt=Plaid c=Khaki c2=Chocolate_brown
Accordion pleated skirt|Chân váy dập ly|k=skirt L=104 F=17 d=accor c=Metallic_gold
Skater skirt|Chân váy xòe tròn|k=skirt L=89 F=19 s=wavy c=Coral
Wrap skirt|Chân váy quấn|k=skirt L=95 F=14 d=wrap,tie c=Teal
Tulip skirt|Chân váy tulip|k=skirt L=94 F=11 s=tulip c=Lilac
Tiered skirt|Chân váy xếp tầng|k=skirt L=100 F=18 d=tier c=Cream
Ruffle skirt|Chân váy bèo|k=skirt L=90 F=16 d=ruf c=Peach
Mermaid skirt|Chân váy đuôi cá|k=skirt L=108 F=17 s=mer c=Emerald_green
Asymmetrical skirt|Chân váy vạt lệch|k=skirt L=98 F=15 s=asym c=Plum
High-low skirt|Chân váy trước ngắn sau dài|k=skirt L=106 F=18 s=hilo c=Crimson_red
Slit skirt|Chân váy xẻ|k=skirt L=106 F=13 d=slit c=Jet_black
Straight skirt|Chân váy suông|k=skirt L=97 F=11 c=Olive_green
Balloon skirt|Chân váy bong bóng|k=skirt L=91 F=17 s=ball c=Lavender
Cargo skirt|Chân váy túi hộp|k=skirt L=94 F=13 d=cargo c=Khaki
Denim skirt|Chân váy jean|k=skirt L=89 F=13 d=stitch,btn pt=Denim_wash c=Cobalt_blue
Satin slip skirt|Chân váy satin|k=skirt L=103 F=13 d=sheen,bias c=Rose_gold
Tulle skirt|Chân váy tulle|k=skirt L=98 F=21 d=tulle c=Pastel_pink
Skort|Quần giả váy|k=skirt L=87 F=14 d=wrap,under c=Light_gray
Mini dress|Đầm ngắn|k=dress L=88 F=14 sl=0 nk=scoop c=Hot_pink
Midi dress|Đầm midi|k=dress L=101 F=15 sl=short nk=sq c=Sky_blue
Maxi dress|Đầm maxi|k=dress L=111 F=18 sl=0 nk=v c=Coral
A-line dress|Đầm chữ A|k=dress L=93 F=18 sl=cap nk=crew c=Butter_yellow
Bodycon dress|Đầm ôm|k=dress L=92 F=9 s=pencil sl=long nk=crew c=Jet_black
Slip dress|Đầm hai dây lụa|k=dress L=98 F=12 sl=0 nk=cami d=sheen,lacehem c=Lavender
Sundress|Đầm mùa hè|k=dress L=94 F=18 sl=0 nk=cami pt=Floral_print c=Butter_yellow c2=Coral
Wrap dress|Đầm quấn|k=dress L=97 F=15 sl=tq nk=dv d=wrap,tie c=Emerald_green
Shirt dress|Đầm sơ mi|k=dress L=94 F=13 sl=elbow nk=shirt d=btn,belt c=Baby_blue
Polo dress|Đầm polo|k=dress L=90 F=14 sl=short nk=polo d=hemline c=Pure_white c2=Forest_green
T-shirt dress|Đầm thun|k=dress L=90 F=12 sl=elbow nk=crew ft=over d=gfx c=Light_gray
Babydoll dress|Đầm babydoll|k=dress L=88 F=19 w=62 sl=short sv=puff nk=sq c=Lilac
Smocked dress|Đầm chun ngực|k=dress L=98 F=17 sl=short sv=puff nk=sq d=smock,tier c=Mint_green
Fit-and-flare dress|Đầm ôm eo xòe|k=dress L=93 F=20 sl=0 nk=sweet s=wavy c=Crimson_red
Shift dress|Đầm suông|k=dress L=91 F=12 nowaist sl=short nk=boat d=block c=Burnt_orange c2=Cream
Sheath dress|Đầm bút chì|k=dress L=97 F=10 s=pencil sl=cap nk=sq d=belt c=Navy_blue
Empire waist dress|Đầm eo cao|k=dress L=108 F=15 w=61 sl=cap nk=sq c=Lavender c2=Royal_blue d=sash
Drop-waist dress|Đầm hạ eo|k=dress L=93 F=16 w=78 sl=0 nk=v d=pleat,sash c=Cream c2=Jet_black
Peplum dress|Đầm peplum|k=dress L=96 F=10 s=pencil sl=0 nk=sq d=pep c=Cobalt_blue
Mermaid dress|Đầm đuôi cá|k=dress L=111 F=18 s=mer sl=0 nk=v c=Teal
Ball gown|Đầm dạ hội xòe|k=dress L=112 F=25 sl=0 nk=sweet d=glit c=Royal_blue
Cocktail dress|Đầm cocktail|k=dress L=93 F=16 sl=0 nk=one d=sheen c=Wine_red
Evening gown|Đầm dạ hội|k=dress L=112 F=16 sl=0 nk=v d=slit,sheen c=Emerald_green
Sweater dress|Đầm len|k=dress L=92 F=11 nowaist sl=long nk=turtle d=cable c=Cream
Pinafore dress|Đầm yếm|k=dress L=91 F=16 sl=long nk=pina d=btn2,inner c=Camel_brown c2=Pure_white
Cheongsam|Sườn xám|k=dress L=104 F=10 s=pencil sl=cap nk=mand d=frog,slit,brocade c=Crimson_red c2=Metallic_gold
Off-shoulder dress|Đầm trễ vai|k=dress L=95 F=17 sl=short nk=off d=ruftop c=Pastel_pink
Halter dress|Đầm cổ yếm|k=dress L=100 F=15 sl=0 nk=hal c=Burnt_orange
Strapless dress|Đầm quây|k=dress L=92 F=16 sl=0 nk=tube c=Deep_purple d=sash c2=Metallic_silver
One-shoulder dress|Đầm lệch vai|k=dress L=104 F=14 sl=0 nk=one s=asym c=Cobalt_blue
Skinny jeans|Quần jean bó|k=pants P=5,4,3 d=stitch pt=Denim_wash c=Navy_blue
Slim-fit jeans|Quần jean ôm|k=pants P=5,4.5,4 d=stitch pt=Denim_wash c=Cobalt_blue
Straight-leg jeans|Quần jean ống đứng|k=pants P=5.5,5.5,5.5 d=stitch pt=Denim_wash c=Royal_blue
Mom jeans|Quần mom jeans|k=pants P=7,6,4.5 L=107 hi d=stitch,roll pt=Denim_wash c=Sky_blue
Boyfriend jeans|Quần boyfriend jeans|k=pants P=6.5,6.5,5.5 L=106 d=stitch,roll,rip pt=Denim_wash c=Sky_blue
Baggy jeans|Quần jean baggy|k=pants P=7,8,8 d=stitch,stack pt=Denim_wash c=Royal_blue
Wide-leg pants|Quần ống rộng|k=pants P=7,8,9 hi d=crease c=Cream
Palazzo pants|Quần palazzo|k=pants P=8,10,12 hi d=drape c=Emerald_green
Flared pants|Quần ống loe|k=pants P=5,4.5,9 c=Burnt_orange
Bootcut jeans|Quần jean bootcut|k=pants P=5,5,7 d=stitch pt=Denim_wash c=Navy_blue
Tailored trousers|Quần âu may đo|k=pants P=5.5,5,4.5 d=crease,belt c=Charcoal_gray
Pleated trousers|Quần âu xếp ly|k=pants P=7,6,5 hi d=crease,pl2 c=Camel_brown
Cigarette pants|Quần ống điếu|k=pants P=5,4,3.5 L=106 d=crease c=Jet_black
Culottes|Quần culottes|k=pants P=8,10,10 L=99 hi c=Mustard_yellow
Capri pants|Quần capri|k=pants P=5,4.5,4 L=101 c=Pure_white
Cargo pants|Quần túi hộp|k=pants P=6.5,7,6 d=cargo c=Olive_green
Parachute pants|Quần dù|k=pants P=8,9,5 d=cinch,drape c=Light_gray
Joggers|Quần jogger|k=pants P=6,6,3.5 d=cuff,draw c=Charcoal_gray
Sweatpants|Quần nỉ|k=pants P=7,7,5 d=cuff,draw c=Light_gray
Track pants|Quần thể thao sọc|k=pants P=6,6,5.5 d=track c=Navy_blue c2=Pure_white
Leggings|Quần legging|k=pants P=4.5,4,3 c=Jet_black
Flare leggings|Legging ống loe|k=pants P=4.5,4,8 d=vband c=Jet_black
Leather pants|Quần da|k=pants P=5,4.5,4 d=sheen c=Jet_black
Corduroy pants|Quần nhung tăm|k=pants P=6,6,6.5 d=cord c=Chocolate_brown
Linen pants|Quần linen|k=pants P=7,7.5,7.5 d=draw,drape c=Ivory
Paperbag pants|Quần cạp túi giấy|k=pants P=7,6,4.5 hi d=paper,tie c=Khaki
Denim shorts|Quần short jean|k=shorts L=85 P=6.5 d=stitch,fray pt=Denim_wash c=Sky_blue
High-waisted shorts|Quần short cạp cao|k=shorts L=85 P=6.5 hi d=btn2 c=Beige
Dolphin shorts|Quần short dolphin|k=shorts L=83 P=6.5 d=trim,round c=Coral c2=Pure_white
Biker shorts|Quần short đạp xe|k=shorts L=91 P=5 c=Jet_black
Bermuda shorts|Quần bermuda|k=shorts L=95 P=7 d=crease c=Khaki
Tailored shorts|Quần short may đo|k=shorts L=88 P=7 d=crease,belt c=Charcoal_gray
Cargo shorts|Quần short túi hộp|k=shorts L=92 P=7.5 d=cargo c=Olive_green
Linen shorts|Quần short linen|k=shorts L=87 P=7.5 d=draw c=Ivory
Sweatshorts|Quần short nỉ|k=shorts L=87 P=7 d=draw,hemband c=Light_gray
Jumpsuit|Áo liền quần dài|k=jump P=6.5,7,7.5 sl=0 nk=v d=belt c=Teal
Romper|Áo liền quần short|k=romp L=86 P=7.5 sl=short nk=v d=belt pt=Floral_print c=Coral c2=Cream
Overalls|Quần yếm|k=over P=7,6.5,6 d=stitch pt=Denim_wash c=Royal_blue
Shortalls|Yếm short|k=overs L=86 P=7 d=stitch pt=Denim_wash c=Sky_blue`));

  /* ===================== LỄ PHỤC NỮ ===================== */
  reg('formalF', list(`
Evening gown|Đầm dạ hội|k=dress L=112 F=16 sl=0 nk=v d=slit,sheen c=Wine_red a=Diamond_choker
Ball gown|Đầm xòe hoàng gia|k=dress L=112 F=27 sl=0 nk=sweet d=glit,tulle c=Royal_blue a=Tiara,Opera_gloves
Mermaid gown|Đầm đuôi cá|k=dress L=112 F=20 s=mer sl=0 nk=sweet d=sheen c=Emerald_green
Trumpet gown|Đầm kèn trumpet|k=dress L=112 F=19 s=trum sl=0 nk=v d=sheen c=Cobalt_blue
A-line evening gown|Đầm dạ hội chữ A|k=dress L=112 F=20 sl=cap nk=v d=sash c=Deep_purple c2=Metallic_silver
Sheath evening dress|Đầm dạ hội ôm suông|k=dress L=110 F=10 s=pencil sl=0 nk=sq c=Jet_black a=Pearl_drop_earrings
Empire waist gown|Đầm eo cao Empire|k=dress L=112 F=16 w=61 sl=cap nk=sq d=sash c=Baby_blue c2=Metallic_silver
Satin slip gown|Đầm lụa satin hai dây|k=dress L=112 F=13 sl=0 nk=cowl d=sheen,bias c=Rose_gold
Cape gown|Đầm áo choàng|k=dress L=112 F=15 sl=0 nk=v cape c=Royal_blue c2=Navy_blue
High-low evening dress|Đầm trước ngắn sau dài|k=dress L=112 F=20 s=hilo sl=0 nk=sweet c=Crimson_red
Off-the-shoulder gown|Đầm dạ hội trễ vai|k=dress L=112 F=20 sl=cap nk=off c=Burgundy a=Diamond_choker
Strapless gown|Đầm dạ hội quây|k=dress L=112 F=18 sl=0 nk=tube c=Teal d=drape a=Opera_gloves
One-shoulder gown|Đầm dạ hội lệch vai|k=dress L=112 F=16 sl=0 nk=one d=drape,slit c=Coral
Halter neck gown|Đầm dạ hội cổ yếm|k=dress L=112 F=15 sl=0 nk=hal d=sheen c=Metallic_gold
Backless evening gown|Đầm dạ hội hở lưng|k=dress L=112 F=15 sl=long nk=boat d=sheen,openback c=Jet_black
High-slit evening gown|Đầm dạ hội xẻ cao|k=dress L=112 F=15 sl=0 nk=cami d=slit,slithi,sheen c=Crimson_red
Sequin evening gown|Đầm sequin|k=dress L=112 F=14 s=mer sl=long nk=v pt=Sequined c=Metallic_silver
Velvet evening gown|Đầm nhung|k=dress L=112 F=15 sl=long nk=sweet d=velvet c=Wine_red
Lace evening gown|Đầm ren|k=dress L=112 F=17 sl=tq nk=boat pt=Lace_pattern c=Ivory
Tiered tulle gown|Đầm tulle xếp tầng|k=dress L=112 F=25 sl=0 nk=sweet d=tier,tulle c=Pastel_pink
Cocktail dress|Đầm cocktail|k=dress L=93 F=17 sl=0 nk=one d=sheen,sash c=Plum c2=Rose_gold
Little black dress|Đầm đen nhỏ|k=dress L=90 F=12 sl=0 nk=sq c=Jet_black a=Pearl_necklace
Formal pantsuit|Vest quần nữ|k=suit P=6,6,7 j=nk=lapel_ln=hip_d=btn1 nk=v c=Ivory
Tuxedo dress|Đầm tuxedo|k=dress L=89 F=12 sl=long nk=lapel d=db,satlap c=Jet_black c2=Charcoal_gray
Formal jumpsuit|Jumpsuit dạ tiệc|k=jump P=7,8,9 sl=0 nk=one d=sash c=Emerald_green c2=Metallic_gold
Royal court dress|Váy cung đình|k=dress L=112 F=28 sl=elbow sv=bell nk=sq d=panel,ruf,bowfront c=Baby_blue c2=Cream a=Tiara
Wedding dress|Váy cưới|k=dress L=112 F=23 sl=0 nk=sweet d=lacehem,glit c=Pure_white a=Bridal_veil
Princess bridal gown|Váy cưới công chúa|k=dress L=112 F=28 sl=short sv=puff nk=sweet d=tulle,glit c=Pure_white a=Bridal_veil,Tiara
Mermaid bridal gown|Váy cưới đuôi cá|k=dress L=112 F=21 s=mer sl=0 nk=v d=lacehem c=Ivory a=Bridal_veil
Lace bridal gown|Váy cưới ren|k=dress L=112 F=19 sl=long nk=v pt=Lace_pattern c=Pure_white a=Bridal_veil
Minimalist satin wedding dress|Váy cưới satin tối giản|k=dress L=112 F=16 sl=0 nk=sq d=sheen c=Pure_white
Tea-length wedding dress|Váy cưới dáng lửng|k=dress L=102 F=21 sl=cap nk=boat d=tulle,sash c=Pure_white c2=Pastel_pink a=Bridal_veil`), { set: true });

  reg('tradF', list(`
Vietnamese Ao Dai|Áo dài Việt Nam|k=aodai sl=long nk=mand c=Crimson_red c2=Pure_white d=lotus
Vietnamese Nhat Binh|Áo Nhật Bình|k=robe sl=long sv=wide nk=nhat L=106 F=14 d=roundel,band c=Royal_blue c2=Metallic_gold a=khandong
Korean Hanbok|Hanbok Hàn Quốc|k=hanbok sl=long sv=lan c=Pastel_pink c2=Royal_blue
Japanese Furisode|Furisode Nhật Bản|k=kimono sl=long sv=furi L=110 pt=Floral_print c=Coral c2=Metallic_gold
Japanese Uchikake|Uchikake Nhật Bản|k=kimono sl=long sv=furi L=113 F=16 open pt=Floral_print c=Pure_white c2=Crimson_red
Chinese Qipao|Sườn xám Trung Hoa|k=dress L=104 F=10 s=pencil sl=cap nk=mand d=frog,slit,brocade c=Crimson_red c2=Metallic_gold
Chinese Hanfu|Hán phục|k=hanfu sl=long sv=wide L=112 F=17 d=ribbon c=Mint_green c2=Pure_white
Chinese Xiuhefu|Áo cưới Tú Hòa|k=robe sl=long sv=bell nk=mand L=112 F=16 d=skirtgold,frog,brocade c=Crimson_red c2=Metallic_gold
Thai Chut Thai|Trang phục Chut Thái|k=sabai L=111 F=11 c=Emerald_green c2=Metallic_gold
Indian Saree|Sari Ấn Độ|k=saree L=112 F=14 c=Fuchsia c2=Metallic_gold`), { set: true });

  /* ===================== ÁO NAM ===================== */
  reg('topM', list(`
Crew neck T-shirt|Áo thun cổ tròn|sl=short nk=crew c=Pure_white
V-neck T-shirt|Áo thun cổ tim|sl=short nk=v c=Charcoal_gray
Oversized T-shirt|Áo thun rộng|sl=elbow nk=crew ft=over ln=tunic c=Cream
Boxy T-shirt|Áo thun dáng hộp|sl=elbow nk=crew ft=over ln=waist c=Olive_green
Graphic tee|Áo thun in hình|sl=short nk=crew d=gfx c=Jet_black
Raglan shirt|Áo raglan|sl=tq nk=crew d=raglan c=Pure_white c2=Crimson_red
Polo shirt|Áo polo|sl=short nk=polo c=Navy_blue
Knit polo|Polo len|sl=short nk=polo d=knit,trim c=Camel_brown c2=Cream
Henley shirt|Áo henley|sl=long nk=henley c=Light_gray
Long-sleeve tee|Áo thun dài tay|sl=long nk=crew c=Forest_green
Tank top|Áo ba lỗ|sl=0 nk=scoop c=Pure_white
Dress shirt|Sơ mi công sở|sl=long nk=shirt d=btn,ntie c=Pure_white c2=Navy_blue
Oxford shirt|Sơ mi oxford|sl=long nk=shirt d=btn,pkt c=Baby_blue
Linen shirt|Sơ mi linen|sl=elbow nk=shirt d=btn ft=over c=Ivory
Flannel shirt|Sơ mi flannel|sl=long nk=shirt d=btn,pkt ft=over pt=Plaid c=Forest_green c2=Jet_black
Denim shirt|Sơ mi denim|sl=long nk=shirt d=btn,pkt,stitch pt=Denim_wash c=Cobalt_blue
Cuban collar shirt|Sơ mi cổ Cuba|sl=short nk=cuban d=btn c=Mint_green
Hawaiian shirt|Sơ mi Hawaii|sl=short nk=cuban d=btn pt=Tropical_print c=Teal c2=Butter_yellow
Mandarin collar shirt|Sơ mi cổ tàu|sl=long nk=mand d=btn c=Pure_white
Overshirt|Sơ mi khoác|sl=long nk=shirt d=btn,pkt,inner ft=over c=Khaki c2=Pure_white
Rugby shirt|Áo rugby|sl=long nk=polo pt=Horizontal_stripes ft=over c=Navy_blue c2=Butter_yellow
Crewneck sweatshirt|Áo nỉ cổ tròn|sl=long nk=crew ft=over d=cuff c=Light_gray
Hoodie|Áo hoodie|sl=long nk=hood ft=over d=kanga,cuff c=Jet_black
Zip-up hoodie|Hoodie khóa kéo|sl=long nk=hood ft=over d=zip,kanga,cuff c=Navy_blue
Half-zip pullover|Áo chui khóa nửa ngực|sl=long nk=mock d=half,cuff c=Cream
Knit sweater|Áo len|sl=long nk=crew d=knit,cuff c=Mustard_yellow
Cable knit sweater|Áo len vặn thừng|sl=long nk=crew ft=over d=cable,cuff c=Ivory
Turtleneck sweater|Áo len cổ lọ|sl=long nk=turtle d=rib c=Jet_black
Cardigan|Áo cardigan|sl=long nk=dv d=btn,knit,cuff,inner c=Beige c2=Pure_white
Sweater vest|Gile len|sl=0 nk=v d=cable,cuff,inner c=Navy_blue c2=Pure_white pt=Argyle
Fleece pullover|Áo nỉ lông cừu|sl=long nk=mock ft=over d=half,fleece,pkt c=Camel_brown`));
  reg('jacketM', list(`
Suit jacket|Áo vest|sl=long nk=lapel d=btn1,pkt2 c=Navy_blue
Blazer|Áo blazer|sl=long nk=lapel d=btn1,pkt2 c=Beige
Double-breasted blazer|Blazer hai hàng nút|sl=long nk=lapel d=db,pkt2 c=Navy_blue
Tuxedo|Áo tuxedo|sl=long nk=lapel d=btn1,satlap c=Jet_black c2=Charcoal_gray
Waistcoat|Áo gile|sl=0 nk=dv d=btn,close ln=waist c=Charcoal_gray
Denim jacket|Áo khoác jean|sl=long nk=collar ln=waist d=btn,stitch,pkt4 pt=Denim_wash c=Royal_blue
Leather biker jacket|Áo da biker|sl=long nk=lapel ln=waist d=zip,sheen,biker c=Jet_black
Bomber jacket|Áo bomber|sl=long nk=rib ln=waist ft=over d=zip,cuff c=Olive_green
Varsity jacket|Áo varsity|sl=long nk=rib ln=waist ft=over d=btn,cuff,raglan,patch,trim c=Navy_blue c2=Cream
Harrington jacket|Áo Harrington|sl=long nk=collar ln=waist d=zip,cuff,pkt2 c=Khaki
Coach jacket|Áo coach|sl=long nk=collar ln=hip ft=over d=btn c=Forest_green
Windbreaker|Áo gió|sl=long nk=high ft=over d=zip,block c=Cobalt_blue c2=Pure_white
Track jacket|Áo khoác thể thao|sl=long nk=high d=zip,stripe,cuff c=Crimson_red c2=Pure_white
Field jacket|Áo field jacket|sl=long nk=collar ln=tunic d=btn,pkt4 c=Olive_green
Chore jacket|Áo chore jacket|sl=long nk=collar ln=hip d=btn,pkt3 c=Cobalt_blue
Puffer jacket|Áo phao|sl=long nk=high ft=over d=puffy,zip c=Mustard_yellow
Parka|Áo parka|sl=long nk=high ln=long ft=over d=zip,furhood,pkt4 c=Olive_green
Trench coat|Áo măng tô|sl=long nk=lapel ln=long d=db,belt,epau c=Khaki
Overcoat|Áo khoác dạ dài|sl=long nk=lapel ln=long d=btn c=Charcoal_gray`));
  reg('bottomM', list(`
Slim-fit jeans|Quần jean ôm|k=pants P=5.5,5,4.5 d=stitch pt=Denim_wash c=Navy_blue
Straight-leg jeans|Quần jean ống đứng|k=pants P=6,6,6 d=stitch pt=Denim_wash c=Cobalt_blue
Relaxed-fit jeans|Quần jean thoải mái|k=pants P=6.5,6.5,6.5 d=stitch pt=Denim_wash c=Sky_blue
Baggy jeans|Quần jean baggy|k=pants P=7,8,8 d=stitch,stack pt=Denim_wash c=Royal_blue
Chinos|Quần chinos|k=pants P=6,5.5,5 d=belt c=Khaki
Dress trousers|Quần âu|k=pants P=6,5.5,5.5 d=crease,belt c=Jet_black
Pleated trousers|Quần âu xếp ly|k=pants P=7,6.5,5.5 d=crease,pl2 c=Camel_brown
Wide-leg trousers|Quần ống rộng|k=pants P=7,8,9 d=crease c=Charcoal_gray
Cargo pants|Quần túi hộp|k=pants P=7,7,6 d=cargo c=Olive_green
Corduroy pants|Quần nhung tăm|k=pants P=6.5,6.5,6.5 d=cord c=Chocolate_brown
Linen pants|Quần linen|k=pants P=7,7,7 d=draw,drape c=Ivory
Joggers|Quần jogger|k=pants P=6.5,6,4 d=cuff,draw c=Charcoal_gray
Sweatpants|Quần nỉ|k=pants P=7,7,5 d=cuff,draw c=Light_gray
Track pants|Quần thể thao sọc|k=pants P=6,6,6 d=track c=Jet_black c2=Pure_white
Chino shorts|Quần short chino|k=shorts L=91 P=7 d=belt c=Beige
Denim shorts|Quần short jean|k=shorts L=91 P=7 d=stitch,fray pt=Denim_wash c=Sky_blue
Cargo shorts|Quần short túi hộp|k=shorts L=94 P=7.5 d=cargo c=Olive_green
Athletic shorts|Quần short thể thao|k=shorts L=90 P=7.5 d=track c=Crimson_red c2=Pure_white
Sweatshorts|Quần short nỉ|k=shorts L=91 P=7 d=draw,hemband c=Light_gray`));

  /* ===================== LỄ PHỤC NAM ===================== */
  reg('formalM', list(`
Classic black tuxedo|Tuxedo đen cổ điển|k=suit j=d=btn1,satlap c=Jet_black c2=Charcoal_gray n=bow
Velvet tuxedo|Tuxedo nhung|k=suit j=d=btn1,satlap,velvet c=Wine_red c2=Jet_black n=bow pc=Jet_black
White dinner jacket|Áo dinner jacket trắng|k=suit j=nk=shawl_d=btn1 c=Ivory n=bow pc=Jet_black
Double-breasted tuxedo|Tuxedo hai hàng nút|k=suit j=d=db,satlap c=Navy_blue c2=Jet_black n=bow
Shawl lapel tuxedo|Tuxedo ve sam|k=suit j=nk=shawl_d=btn1,satlap c=Burgundy c2=Jet_black n=bow pc=Jet_black
Peak lapel tuxedo|Tuxedo ve nhọn|k=suit j=nk=peak_d=btn1,satlap c=Jet_black c2=Light_gray n=bow
Tailcoat|Áo đuôi tôm|k=suit j=nk=peak_ln=crop_d=tail,db c=Jet_black vest=Pure_white n=bowW
Morning coat|Áo morning coat|k=suit j=nk=peak_d=tail,btn1 c=Charcoal_gray vest=Light_gray n=tie nc=Metallic_silver pc=Light_gray pt2=Pinstripe
Three-piece suit|Bộ vest ba mảnh|k=suit j=d=btn1 c=Navy_blue vest=Navy_blue n=tie nc=Burgundy
Two-piece formal suit|Bộ vest hai mảnh|k=suit j=d=btn1,pkt2 c=Charcoal_gray n=tie nc=Cobalt_blue
Double-breasted suit|Vest hai hàng nút|k=suit j=d=db,pkt2 c=Chocolate_brown n=tie nc=Mustard_yellow
Slim-fit formal suit|Vest ôm dáng|k=suit P=5,4.5,4 j=ft=slim_d=btn1 c=Royal_blue n=tie nc=Jet_black
Pinstripe suit|Vest kẻ sọc|k=suit j=d=btn1,pkt2 c=Navy_blue pt=Pinstripe c2=Light_gray n=tie nc=Crimson_red
Jacquard dinner jacket|Dinner jacket vải jacquard|k=suit j=nk=shawl_d=btn1,brocade c=Deep_purple c2=Metallic_gold n=bow pc=Jet_black
Embroidered tuxedo|Tuxedo thêu|k=suit j=d=btn1,satlap pt=Embroidered c=Jet_black c2=Metallic_gold n=bow
Sequin formal jacket|Áo vest sequin|k=suit j=d=btn1,satlap pt=Sequined c=Metallic_silver c2=Jet_black n=bow pc=Jet_black
Military-style formal suit|Lễ phục kiểu quân đội|k=suit j=nk=mand_d=db,epau,belt,trim,close c=Navy_blue c2=Metallic_gold n=0
Cape suit|Vest áo choàng|k=suit cape j=d=btn1 c=Jet_black c2=Wine_red n=ascot nc=Pure_white
Mandarin collar suit|Vest cổ tàu|k=suit j=nk=mand_d=btn,close c=Charcoal_gray n=0
Nehru suit|Vest Nehru|k=suit j=nk=mand_d=btn,close,pkt c=Cream n=0
Formal tuxedo with cummerbund|Tuxedo đai lưng|k=suit j=d=btn0,satlap c=Jet_black c2=Charcoal_gray n=bow a=Cummerbund nc=Crimson_red
Formal white suit|Vest trắng|k=suit j=d=btn1,pkt2 c=Pure_white n=tie nc=Pure_white`), { set: true });
  reg('tradM', list(`
Vietnamese Men's Ao Dai|Áo dài nam|k=aodai men sl=long nk=mand c=Royal_blue c2=Pure_white d=roundel a=khandong
Vietnamese Ao Ngu Than|Áo ngũ thân|k=aodai men sl=long nk=mand c=Jet_black c2=Pure_white d=nguthan a=khandong
Korean Men's Hanbok|Hanbok nam|k=hanbok men sl=long sv=lan c=Sky_blue c2=Navy_blue
Japanese Montsuki hakama|Montsuki hakama|k=kimono men sl=long sv=wide hakama c=Jet_black c2=Light_gray
Chinese Tangzhuang|Áo Đường trang|k=suit j=nk=mand_d=frog,close,brocade c=Crimson_red c2=Metallic_gold n=0 pc=Jet_black
Chinese Zhongshan suit|Áo Trung Sơn|k=suit j=nk=mandhi_d=btn,close,pkt4 c=Slate_gray n=0
Chinese Men's Hanfu|Hán phục nam|k=robe men sl=long sv=wide nk=cross L=112 F=13 d=sash c=Pure_white c2=Navy_blue
Thai Suea Phraratchathan|Áo Suea Phraratchathan|k=suit j=nk=mand_d=btn,close,pkt sash c=Ivory c2=Deep_purple n=0 pc=Navy_blue
Indian Sherwani|Sherwani Ấn Độ|k=suit j=nk=mand_ln=long_d=btn,close,brocade c=Cream c2=Metallic_gold n=0 stole=Crimson_red P=5,4,3.5 pc=Pure_white
Scottish Highland kilt|Kilt cao nguyên Scotland|k=kilt j=ln=waist_d=btn1 c=Charcoal_gray pc=Forest_green c2=Crimson_red n=tie nc=Forest_green`), { set: true });

  /* ===================== ĐỒ TẬP ===================== (cùng cách ghi với trang phục sân khấu) */
  reg('train', list(`
Basic white tee joggers|Áo thun trắng, jogger xám|T=sl=elbow_nk=crew_ft=over_ln=tunic_c=Pure_white B=pants,Joggers,,Charcoal_gray M=Joggers,Charcoal_gray S=Running_shoes
Black tee sweatpants|Áo thun đen, quần nỉ|T=sl=elbow_nk=crew_ft=over_ln=tunic_c=Charcoal_gray B=pants,Sweatpants,,Light_gray M=Sweatpants,Light_gray S=Chunky_sneakers
Mint raglan track|Raglan xanh bạc hà, quần sọc|T=sl=tq_nk=crew_d=raglan_c=Pure_white_c2=Mint_green B=pants,Track_pants,,Teal,Pure_white M=Track_pants,Teal S=Running_shoes
Pink raglan joggers|Raglan hồng, jogger đen|T=sl=tq_nk=crew_d=raglan_c=Pure_white_c2=Pastel_pink B=pants,Joggers,,Jet_black M=Joggers,Jet_black S=Low-top_sneakers
Navy tracksuit|Bộ thể thao xanh navy|T=sl=short_nk=crew_c=Pure_white J=sl=long_nk=high_d=zip,stripe,cuff_c=Navy_blue_c2=Pure_white B=pants,Track_pants,,Navy_blue,Pure_white M=Track_pants,Navy_blue S=Running_shoes
Red tracksuit|Bộ thể thao đỏ|T=sl=short_nk=crew_c=Pure_white J=sl=long_nk=high_d=zip,stripe,cuff_c=Crimson_red_c2=Pure_white B=pants,Track_pants,,Jet_black,Pure_white M=Track_pants,Jet_black S=High-top_sneakers
Lavender hoodie set|Bộ nỉ có mũ tím oải hương|T=sl=long_nk=hood_ft=over_d=kanga,cuff_c=Lavender B=pants,Sweatpants,,Lavender M=Sweatpants,Lavender S=Chunky_sneakers
Gray hoodie set|Bộ nỉ có mũ xám|T=sl=long_nk=hood_ft=over_d=kanga,cuff_c=Light_gray B=pants,Sweatpants,,Charcoal_gray M=Sweatpants,Charcoal_gray S=Running_shoes
Sky crewneck shorts|Áo nỉ xanh trời, quần short|T=sl=long_nk=crew_ft=over_d=cuff_c=Sky_blue B=shorts,Sweatshorts,,Light_gray M=Sweatshorts,Light_gray S=High-top_sneakers
Butter tee athletic shorts|Áo thun vàng bơ, short thể thao|T=sl=short_nk=crew_c=Butter_yellow B=shorts,Bermuda_shorts,,Navy_blue M=Athletic_shorts,Navy_blue S=Running_shoes
Sporty tank joggers|Áo ba lỗ, jogger xanh|T=sl=0_nk=scoop_c=Pure_white B=pants,Joggers,,Royal_blue M=Joggers,Royal_blue S=Running_shoes A=Wristwatch
Dance windbreaker set|Áo gió tập nhảy|T=sl=short_nk=crew_c=Pure_white J=sl=long_nk=high_ft=over_d=zip,block_c=Teal_c2=Pure_white B=pants,Parachute_pants,,Light_gray M=Joggers,Light_gray S=Chunky_sneakers
Zip hoodie leggings|Hoodie khóa kéo, quần tập|T=sl=short_nk=crew_c=Pure_white J=sl=long_nk=hood_ft=over_d=zip,kanga,cuff_c=Pastel_pink B=pants,Leggings,,Charcoal_gray M=Track_pants,Charcoal_gray S=Running_shoes
Headband tee set|Áo thun san hô, băng đô|T=sl=short_nk=crew_c=Coral B=pants,Track_pants,,Charcoal_gray,Pure_white M=Track_pants,Charcoal_gray S=Running_shoes A=Headband
Half zip training set|Áo khóa nửa ngực, quần thể thao|T=sl=long_nk=mock_d=half,cuff_c=Forest_green B=pants,Joggers,,Jet_black M=Joggers,Jet_black S=Running_shoes
Ballet warm up|Đồ khởi động múa|T=sl=long_nk=v_ft=slim_c=Pastel_pink B=pants,Leggings,,Light_gray M=Joggers,Light_gray S=Ballet_flats SM=Slip-on_sneakers L=warmer
Oversized tee shorts|Áo thun rộng xanh, short đen|T=sl=elbow_nk=crew_ft=over_ln=tunic_c=Baby_blue B=shorts,Bermuda_shorts,,Jet_black M=Athletic_shorts,Jet_black S=High-top_sneakers
Cap and sweats set|Đồ nỉ kem, mũ lưỡi trai|T=sl=long_nk=crew_ft=over_d=cuff_c=Cream B=pants,Sweatpants,,Camel_brown M=Sweatpants,Camel_brown S=Low-top_sneakers A=Baseball_cap`));

  /* ===================== TRANG PHỤC SÂN KHẤU THEO CONCEPT =====================
     top; j (áo khoác); bot; a (phụ kiện); s (giày) — dấu cách trong từng phần thay bằng "_" */
  reg('stage', list(`
School uniform concept|Đồng phục học đường|T=sl=long_nk=shirt_d=btn,ntie_c=Pure_white_c2=Crimson_red J=sl=long_nk=lapel_d=btn1,patch_c=Navy_blue B=skirt,Pleated_skirt,Plaid,Charcoal_gray,Crimson_red M=Dress_trousers,Charcoal_gray S=Loafers
Preppy plaid blazer set|Bộ blazer kẻ caro|T=sl=long_nk=v_d=knit,inner,trim_c=Cream_c2=Navy_blue J=sl=long_nk=lapel_d=btn1_pt=Plaid_c=Camel_brown_c2=Burgundy B=skirt,Pleated_skirt,Plaid,Camel_brown,Burgundy M=Pleated_trousers,Camel_brown S=Loafers A=Beret
Sailor school outfit|Đồng phục thủy thủ|T=sl=short_nk=sailor_c=Pure_white_c2=Navy_blue B=skirt,Pleated_skirt,,Navy_blue M=Dress_trousers,Navy_blue S=Mary_Janes
Cheerleader sporty outfit|Đồ cổ vũ thể thao|T=sl=0_nk=v_ft=slim_ln=crop_d=trim,letter_c=Crimson_red_c2=Pure_white B=skirt,Tennis_skirt,,Crimson_red,Pure_white M=Track_pants,Crimson_red S=High-top_sneakers P=pompom
Varsity streetwear set|Bộ varsity đường phố|T=sl=short_nk=crew_d=gfx_c=Pure_white J=sl=long_nk=rib_ft=over_ln=waist_d=btn,cuff,raglan,patch,trim_c=Forest_green_c2=Cream B=pants,Baggy_jeans,Denim_wash,Sky_blue M=Baggy_jeans,Sky_blue S=Chunky_sneakers A=Baseball_cap
Pastel tennis outfit|Đồ tennis pastel|T=sl=0_nk=polo_ft=slim_d=trim_c=Mint_green_c2=Pure_white B=skirt,Tennis_skirt,,Pure_white,Mint_green M=Athletic_shorts,Pure_white S=Low-top_sneakers A=Visor_cap
Summer marine outfit|Đồ biển mùa hè|T=sl=short_nk=boat_pt=Horizontal_stripes_c=Pure_white_c2=Cobalt_blue B=shorts,High-waisted_shorts,,Navy_blue M=Chino_shorts,Pure_white S=Espadrilles A=Straw_sun_hat,Silk_scarf
Denim on denim retro set|Bộ jean nguyên cây|T=sl=0_nk=tube_ln=crop_c=Pure_white TM=sl=short_nk=crew_c=Pure_white J=sl=long_nk=collar_ln=waist_d=btn,stitch,pkt4_pt=Denim_wash_c=Cobalt_blue B=pants,Flared_pants,Denim_wash,Cobalt_blue M=Straight-leg_jeans,Cobalt_blue S=High-top_sneakers
Cute candy pop outfit|Đồ kẹo ngọt|T=sl=short_sv=puff_nk=sq_ln=crop_pt=Heart_print_c=Pastel_pink_c2=Hot_pink B=skirt,Tiered_skirt,,Butter_yellow M=Chino_shorts,Butter_yellow S=Platform_heels SM=Chunky_sneakers A=Ribbon_bow
Y2K streetwear outfit|Đồ đường phố Y2K|T=sl=cap_nk=crew_ft=slim_ln=crop_d=star_c=Baby_blue_c2=Metallic_silver B=pants,Parachute_pants,,Metallic_silver M=Baggy_jeans,Sky_blue S=Chunky_sneakers A=Chain_belt,Rimless_glasses
Hip-hop oversized cargo set|Bộ cargo hip-hop|T=sl=elbow_nk=crew_ft=over_ln=tunic_d=gfx_c=Jet_black B=pants,Cargo_pants,,Khaki M=Cargo_pants,Khaki S=High-top_sneakers A=Bucket_hat,Chain_necklace
Techwear tactical outfit|Đồ techwear|T=sl=long_nk=turtle_ft=slim_c=Jet_black J=sl=long_nk=high_ln=hip_d=zip,strap,pkt4_c=Charcoal_gray B=pants,Cargo_pants,,Jet_black M=Cargo_pants,Jet_black S=Combat_boots A=Crossbody_bag,facemask
Punk rock leather outfit|Đồ da punk rock|T=sl=0_nk=scoop_ln=crop_d=mesh_c=Charcoal_gray J=sl=long_nk=lapel_ln=waist_d=zip,sheen,biker,stud_c=Jet_black B=skirt,Mini_skirt,Tartan,Crimson_red,Jet_black M=Slim-fit_jeans,Jet_black S=Combat_boots A=Choker,Chain_belt
Grunge layered denim outfit|Đồ denim grunge|T=sl=short_nk=crew_d=gfx_c=Charcoal_gray J=sl=long_nk=shirt_ft=over_ln=tunic_d=btn_pt=Plaid_c=Burgundy_c2=Jet_black B=shorts,Denim_shorts,Denim_wash,Slate_blue M=Relaxed-fit_jeans,Slate_blue S=Combat_boots A=Beanie
Biker racing jacket set|Bộ áo đua mô tô|T=sl=0_nk=scoop_ln=crop_c=Pure_white J=sl=long_nk=high_ln=waist_d=zip,racing,sheen_c=Crimson_red_c2=Pure_white B=pants,Leather_pants,,Jet_black M=Slim-fit_jeans,Jet_black S=Ankle_boots
Military utility uniform|Quân phục đa dụng|T=sl=long_nk=collar_d=btn,pkt4,epau,belt_c=Olive_green B=pants,Cargo_pants,,Olive_green M=Cargo_pants,Olive_green S=Combat_boots A=Beret
Athleisure dance set|Đồ tập nhảy|T=sl=0_nk=rac_ft=slim_ln=bra_c=Neon_pink TM=sl=0_nk=scoop_ft=over_c=Jet_black J=sl=long_nk=hood_ln=crop_ft=over_d=zip,cuff_c=Light_gray B=pants,Joggers,,Charcoal_gray M=Joggers,Charcoal_gray S=Running_shoes
Graffiti street pop outfit|Đồ graffiti đường phố|T=sl=elbow_nk=crew_ft=over_d=splash_c=Pure_white_c2=Neon_pink B=pants,Baggy_jeans,Denim_wash,Royal_blue M=Baggy_jeans,Royal_blue S=Skate_shoes A=Bucket_hat
Cyberpunk neon outfit|Đồ cyberpunk neon|T=sl=0_nk=mock_ft=slim_ln=crop_d=neon_c=Jet_black_c2=Neon_green J=sl=long_nk=high_ln=waist_ft=over_d=zip,neon,sheen_c=Deep_purple_c2=Neon_pink B=pants,Leather_pants,,Jet_black M=Cargo_pants,Jet_black S=High-top_sneakers A=visor
Futuristic metallic silver set|Bộ bạc tương lai|T=sl=long_nk=mock_ft=slim_ln=crop_d=panelline_c=Metallic_silver TM=sl=long_nk=mock_d=panelline_c=Metallic_silver B=skirt,Mini_skirt,,Metallic_silver M=Slim-fit_jeans,Metallic_silver S=Knee-high_boots SM=Chelsea_boots
Holographic sci-fi armor|Giáp hologram viễn tưởng|T=sl=long_nk=mandhi_ft=slim_d=armor_c=Holographic_c2=Metallic_silver B=pants,Leggings,,Metallic_silver M=Slim-fit_jeans,Metallic_silver S=Combat_boots
Gothic lace dark outfit|Đồ ren gothic|k=dress_L=93_F=19_sl=long_sv=bell_nk=sq_d=corset,ruf,lacehem_c=Jet_black_c2=Wine_red T=sl=long_sv=lan_nk=shirt_d=ruffront,lace_c=Jet_black B=dress M=Slim-fit_jeans,Jet_black S=Platform_heels SM=Combat_boots A=Choker
Vampire velvet aristocratic set|Bộ nhung quý tộc ma cà rồng|T=sl=long_sv=lan_nk=shirt_d=ruffront_c=Pure_white J=sl=long_nk=peak_ln=long_d=btn1,velvet,trim_c=Wine_red_c2=Metallic_gold B=pants,Cigarette_pants,,Jet_black M=Dress_trousers,Jet_black S=Knee-high_boots SM=Chelsea_boots
Dark angel feathered outfit|Đồ lông vũ thiên thần bóng tối|k=dress_L=92_F=17_sl=0_nk=sweet_d=corset,feather_c=Jet_black T=sl=long_nk=v_d=feathershoulder_c=Jet_black B=dress M=Slim-fit_jeans,Jet_black S=Thigh-high_boots SM=Combat_boots W=black
Modern ninja shadow outfit|Đồ ninja bóng đêm|T=sl=long_nk=cross_d=sash_c=Jet_black_c2=Crimson_red B=pants,Joggers,,Jet_black M=Joggers,Jet_black S=Combat_boots A=facemask
Steampunk brass corset set|Bộ corset steampunk|T=sl=long_sv=lan_nk=boat_d=overcorset,gear_c=Cream_c2=Chocolate_brown TM=sl=long_nk=shirt_d=btn,overcorset,gear_c=Cream_c2=Chocolate_brown B=skirt,Ruffle_skirt,,Chocolate_brown M=Dress_trousers,Chocolate_brown S=Ankle_boots A=goggles
Phantom masquerade outfit|Đồ dạ hội hóa trang|T=sl=long_nk=shirt_d=ruffront_c=Pure_white J=sl=long_nk=peak_ln=hip_d=btn1,trim_c=Jet_black_c2=Metallic_gold B=skirt,High-low_skirt,,Jet_black M=Dress_trousers,Jet_black S=Stiletto_heels SM=Oxford_shoes A=mask CAPE=Crimson_red
Royal prince military uniform|Quân phục hoàng tử|T=sl=long_nk=mandhi_d=db,epaug,sashdiag,trim,close_c=Pure_white_c2=Metallic_gold B=pants,Tailored_trousers,,Navy_blue M=Dress_trousers,Navy_blue S=Knee-high_boots
Fairytale princess tulle gown|Đầm tulle công chúa cổ tích|k=dress_L=112_F=27_sl=short_sv=puff_nk=sweet_d=tulle,glit_c=Pastel_pink T=sl=long_sv=lan_nk=shirt_d=ruffront_c=Pure_white B=dress M=Dress_trousers,Pastel_pink S=Kitten_heels SM=Oxford_shoes A=Tiara
Baroque gold-embroidered suit|Vest thêu vàng baroque|T=sl=long_nk=shirt_d=ruffront_c=Pure_white J=sl=long_nk=peak_d=btn1_pt=Embroidered_c=Jet_black_c2=Metallic_gold B=pants,Tailored_trousers,,Jet_black M=Dress_trousers,Jet_black S=Oxford_shoes
Ethereal fairy chiffon outfit|Đồ voan tiên nữ|k=dress_L=104_F=20_sl=long_sv=bell_nk=v_d=sheer,layered_c=Mint_green T=sl=long_sv=bell_nk=v_d=sheer_c=Mint_green B=dress M=Linen_pants,Ivory S=Strappy_sandals W=fairy A=flowercrown
Angelic pure white silk set|Bộ lụa trắng thiên thần|k=dress_L=104_F=15_sl=0_nk=cowl_d=sheen_c=Pure_white T=sl=long_sv=lan_nk=dv_d=sheen_c=Pure_white B=dress M=Wide-leg_trousers,Pure_white S=Strappy_sandals SM=Loafers W=white
Dreamy pastel ribbon outfit|Đồ ruy băng pastel mộng mơ|T=sl=short_sv=puff_nk=sq_d=bows_c=Lavender_c2=Pastel_pink TM=sl=long_nk=shirt_d=bow,btn_c=Lavender_c2=Pastel_pink B=skirt,Tulle_skirt,,Baby_blue M=Pleated_trousers,Baby_blue S=Mary_Janes SM=Loafers A=Ribbon_bow
Vintage Victorian ruffled set|Bộ bèo nhún Victoria|T=sl=long_sv=lan_nk=mock_d=ruffront,brooch_c=Ivory B=skirt,Tiered_skirt,,Burgundy M=Pleated_trousers,Burgundy S=Ankle_boots A=brooch
Balletcore satin ribbon set|Bộ balletcore ruy băng satin|T=sl=long_nk=dv_ft=slim_ln=crop_d=wrap,tie_c=Pastel_pink B=skirt,Tulle_skirt,,Pure_white M=Joggers,Light_gray S=Ballet_flats L=warmer A=Ribbon_bow
Celestial starry velvet outfit|Đồ nhung bầu trời sao|k=dress_L=96_F=18_sl=long_nk=sweet_d=velvet_pt=Star_print_c=Navy_blue_c2=Metallic_gold T=sl=long_nk=mock_d=velvet_pt=Star_print_c=Navy_blue_c2=Metallic_gold B=dress M=Dress_trousers,Navy_blue S=Platform_heels SM=Chelsea_boots
Disco sequin retro outfit|Đồ disco sequin|T=sl=0_nk=hal_ft=slim_ln=crop_pt=Sequined_c=Metallic_gold TM=sl=long_nk=cuban_d=btn_pt=Sequined_c=Metallic_gold B=pants,Flared_pants,Sequined,Metallic_gold M=Wide-leg_trousers,Pure_white S=Platform_heels SM=Chelsea_boots A=Hoop_earrings
Retro 80s synthwave set|Bộ synthwave thập niên 80|T=sl=0_nk=tube_ft=slim_c=Neon_pink TM=sl=short_nk=crew_c=Neon_pink J=sl=long_nk=lapel_ft=over_ln=hip_d=btn1,neon_c=Deep_purple_c2=Neon_pink B=pants,Leggings,,Cobalt_blue M=Straight-leg_jeans,Jet_black S=High-top_sneakers A=Headband,Aviator_sunglasses
Jazz cabaret fringe outfit|Đồ tua rua cabaret|k=dress_L=90_F=13_nowaist_sl=0_nk=v_d=fringe,glit_c=Jet_black_c2=Metallic_gold T=sl=long_nk=shirt_d=btn_c=Pure_white J=sl=0_nk=dv_ln=waist_d=btn,close_c=Jet_black B=dress M=Dress_trousers,Jet_black S=Strappy_sandals SM=Oxford_shoes A=Fedora_hat,Opera_gloves AM=Fedora_hat
Modernized Hanbok stage outfit|Hanbok cách tân|k=hanbok_mini_sl=long_sv=lan_c=Crimson_red_c2=Jet_black B=dress M=hb S=Knee-high_boots SM=Combat_boots
Neo-traditional Ao Dai stage set|Áo dài cách tân|k=aodai_mini_sl=long_sv=bell_nk=mand_d=lotus,glit_c=Metallic_gold_c2=Pure_white B=dress M=hb S=Stiletto_heels SM=Oxford_shoes
Modernized Qipao stage outfit|Sườn xám cách tân|k=dress_L=88_F=13_sl=0_nk=mand_d=frog,keyhole,brocade_c=Jet_black_c2=Crimson_red T=sl=long_nk=mand_d=frog,brocade_c=Jet_black_c2=Crimson_red B=dress M=Wide-leg_trousers,Jet_black S=Knee-high_boots SM=Loafers
Samurai streetwear fusion outfit|Đồ samurai đường phố|T=sl=tq_sv=bell_nk=cross_ft=over_d=sash_pt=Geometric_print_c=Jet_black_c2=Crimson_red B=pants,Wide-leg_pants,,Charcoal_gray M=Wide-leg_trousers,Charcoal_gray S=High-top_sneakers A=Headband
Glamorous rhinestone stage suit|Vest đính đá lấp lánh|T=sl=0_nk=v_c=Jet_black J=sl=long_nk=lapel_d=btn1,rhine_c=Pastel_pink B=pants,Flared_pants,,Pastel_pink M=Dress_trousers,Pastel_pink S=Stiletto_heels SM=Loafers
Sleek monochrome chic suit|Vest đơn sắc thanh lịch|T=sl=long_nk=turtle_ft=slim_c=Jet_black J=sl=long_nk=lapel_ft=over_ln=tunic_d=btn1_c=Pure_white B=pants,Wide-leg_pants,,Jet_black M=Wide-leg_trousers,Jet_black S=Loafers`), { set: true });

  /* ===================== PHỤ KIỆN ===================== */
  reg('acc', list(`
Silk bow tie|Nơ cổ lụa|z=neck k=bow c=Jet_black
Formal necktie|Cà vạt lễ phục|z=neck k=tie c=Navy_blue
Ascot tie|Khăn ascot|z=neck k=ascot c=Burgundy
Pocket square|Khăn túi ngực|z=chest k=square c=Pure_white
Cummerbund|Đai lưng cummerbund|z=waist k=cummer c=Crimson_red
Cufflinks|Khuy măng sét|z=wrist k=cuff c=Metallic_gold
Lapel brooch|Ghim ve áo|z=chest k=brooch c=Metallic_gold
Corsage|Hoa cài ngực|z=chest k=corsage c=Pastel_pink
Opera gloves|Găng tay dạ hội|z=hand k=opera c=Pure_white
Tiara|Vương miện|z=head k=tiara c=Metallic_silver
Bridal veil|Khăn voan cô dâu|z=head k=veil c=Pure_white
Fur stole|Khăn lông choàng|z=shoulder k=fur c=Ivory
Satin shawl|Khăn choàng satin|z=shoulder k=shawl c=Lavender
Evening clutch|Ví cầm tay dạ tiệc|z=bag k=clutch c=Metallic_gold sparkle
Diamond choker|Vòng cổ kim cương|z=neck k=diamond c=Holographic
Pearl drop earrings|Bông tai ngọc trai|z=ear k=pearl c=Ivory`), { g: 'Lễ phục' });
  reg('acc', list(`
Baseball cap|Mũ lưỡi trai|z=head k=cap c=Navy_blue
Bucket hat|Mũ tai bèo|z=head k=bucket c=Khaki
Beanie|Mũ len|z=head k=beanie c=Charcoal_gray
Beret|Mũ nồi|z=head k=beret c=Crimson_red
Fedora hat|Mũ fedora|z=head k=fedora c=Chocolate_brown
Straw sun hat|Mũ cói|z=head k=straw c=Butter_yellow
Newsboy cap|Mũ newsboy|z=head k=newsboy c=Camel_brown
Visor cap|Mũ nửa đầu|z=head k=visor c=Pure_white
Headband|Băng đô|z=band k=headband c=Hot_pink
Ribbon bow|Nơ cài tóc|z=hair k=bow c=Crimson_red
Hairpin|Kẹp tóc|z=hair k=pin c=Metallic_gold
Scrunchie|Dây buộc tóc vải|z=hair k=scrunchie c=Lilac
Round glasses|Kính tròn|z=eye k=round c=Metallic_gold
Rectangular glasses|Kính chữ nhật|z=eye k=rect c=Jet_black
Cat-eye glasses|Kính mắt mèo|z=eye k=cat c=Burgundy
Aviator sunglasses|Kính râm phi công|z=eye k=avi c=Metallic_gold
Wayfarer sunglasses|Kính râm wayfarer|z=eye k=way c=Jet_black
Rimless glasses|Kính không gọng|z=eye k=rimless c=Metallic_silver
Backpack|Ba lô|z=bag k=backpack c=Mustard_yellow
Tote bag|Túi tote|z=bag k=tote c=Cream
Crossbody bag|Túi đeo chéo|z=bag k=cross c=Chocolate_brown
Shoulder bag|Túi đeo vai|z=bag k=shoulder c=Jet_black
Messenger bag|Túi đưa thư|z=bag k=messenger c=Olive_green
Clutch bag|Ví cầm tay|z=bag k=clutch c=Burgundy
Fanny pack|Túi bao tử|z=bag k=fanny c=Neon_green
Duffel bag|Túi trống|z=bag k=duffel c=Navy_blue
Stud earrings|Khuyên tai đinh|z=ear k=stud c=Metallic_silver
Hoop earrings|Khuyên tai tròn|z=ear k=hoop c=Metallic_gold
Drop earrings|Khuyên tai dáng rơi|z=ear k=drop c=Royal_blue
Pearl necklace|Vòng cổ ngọc trai|z=neck k=pearls c=Ivory
Pendant necklace|Dây chuyền mặt đá|z=neck k=pendant c=Metallic_gold
Chain necklace|Dây chuyền xích|z=neck k=chain c=Metallic_silver
Choker|Vòng cổ choker|z=neck k=choker c=Jet_black
Wristwatch|Đồng hồ đeo tay|z=wrist k=watch c=Jet_black
Bracelet|Vòng tay|z=wrist k=bracelet c=Rose_gold
Bangle|Vòng kiềng tay|z=wrist k=bangle c=Metallic_gold
Ring|Nhẫn|z=wrist k=ring c=Metallic_silver
Leather belt|Thắt lưng da|z=waist k=belt c=Chocolate_brown
Chain belt|Thắt lưng xích|z=waist k=chainbelt c=Metallic_silver
Necktie|Cà vạt|z=neck k=tie c=Crimson_red
Bow tie|Nơ cổ|z=neck k=bow c=Crimson_red
Silk scarf|Khăn lụa|z=neck k=silk c=Coral
Knit scarf|Khăn len|z=neck k=scarf c=Burgundy
Gloves|Găng tay|z=hand k=gloves c=Jet_black`), { g: 'Thường ngày' });

  reg('shoes', list(`
Low-top sneakers|Sneaker cổ thấp|k=snk c=Pure_white
High-top sneakers|Sneaker cổ cao|k=snk sh=7 c=Crimson_red
Chunky sneakers|Sneaker đế to|k=snk sole=3 sh=1 c=Cream
Canvas sneakers|Giày vải|k=snk canvas c=Navy_blue
Running shoes|Giày chạy bộ|k=snk run sole=2 c=Neon_green
Skate shoes|Giày trượt ván|k=snk wide c=Jet_black
Slip-on sneakers|Giày lười thể thao|k=slip chk c=Jet_black
Espadrilles|Giày cói|k=slip rope c=Baby_blue
Oxford shoes|Giày oxford|k=dress lace c=Jet_black
Derby shoes|Giày derby|k=dress lace open c=Chocolate_brown
Loafers|Giày lười|k=dress strap c=Burgundy
Brogues|Giày brogue|k=dress lace dots c=Camel_brown
Monk strap shoes|Giày khóa monk|k=dress monk c=Chocolate_brown
Boat shoes|Giày mọi đi biển|k=slip boat c=Camel_brown
Ballet flats|Giày búp bê|k=flat bow c=Pastel_pink
Mary Janes|Giày Mary Jane|k=flat mj c=Jet_black
Mules|Giày mules|k=mule c=Beige
Chelsea boots|Bốt Chelsea|k=boot sh=9 elastic c=Chocolate_brown
Combat boots|Bốt chiến binh|k=boot sh=12 lace sole=2 c=Jet_black
Ankle boots|Bốt cổ ngắn|k=boot sh=8 heel=2 c=Camel_brown
Knee-high boots|Bốt cao tới gối|k=boot sh=20 heel=2 c=Jet_black
Thigh-high boots|Bốt cao quá gối|k=boot sh=29 heel=3 c=Jet_black
Stiletto heels|Giày gót nhọn|k=heel heel=5 c=Crimson_red
Block heels|Giày gót vuông|k=heel heel=3 block c=Beige
Kitten heels|Giày gót thấp|k=heel heel=2 c=Pastel_pink
Platform heels|Giày cao gót đế dày|k=heel heel=5 block plat c=Metallic_gold
Wedge heels|Giày đế xuồng|k=heel heel=4 wedge c=Camel_brown
Strappy sandals|Sandal quai mảnh|k=sandal heel=3 straps c=Metallic_silver
Fisherman sandals|Sandal rọ|k=sandal cage c=Chocolate_brown
Slides|Dép quai ngang|k=slide c=Jet_black
Flip-flops|Dép xỏ ngón|k=flip c=Teal
Clogs|Guốc clog|k=clog c=Camel_brown`));

  /* ===================== MÀU & HỌA TIẾT VẢI ===================== */
  reg('color', list(`
Pure white|Trắng tinh|#FAF8F6
Ivory|Trắng ngà|#F7F0DE
Cream|Kem|#F6E7C8
Beige|Be|#DCC5A2
Khaki|Kaki|#B8A273
Light gray|Xám nhạt|#CBC9D0
Charcoal gray|Xám than|#55525C
Jet black|Đen tuyền|#2C2830
Pastel pink|Hồng pastel|#F9C1D0
Baby blue|Xanh em bé|#B9DBF6
Lavender|Tím oải hương|#CDBCF2
Mint green|Xanh bạc hà|#B4E6CD
Butter yellow|Vàng bơ|#FBE394
Peach|Cam đào|#FFC4A5
Lilac|Tím tử đinh hương|#DBB9E8
Crimson red|Đỏ thẫm|#D0364A
Burgundy|Đỏ burgundy|#7C2A3E
Wine red|Đỏ rượu vang|#93293F
Coral|San hô|#FF8671
Burnt orange|Cam cháy|#D06C32
Mustard yellow|Vàng mù tạt|#DBA939
Olive green|Xanh ô liu|#7E8048
Emerald green|Xanh ngọc lục bảo|#2B9A6E
Forest green|Xanh rừng|#3B6B4C
Teal|Xanh mòng két|#2F8E93
Navy blue|Xanh navy|#35457C
Royal blue|Xanh hoàng gia|#4465D6
Cobalt blue|Xanh coban|#3F6CC4
Sky blue|Xanh da trời|#8AC6F2
Deep purple|Tím đậm|#57379A
Plum|Tím mận|#843F74
Chocolate brown|Nâu sô-cô-la|#6E4633
Camel brown|Nâu lạc đà|#B98A58
Tan|Nâu da|#D0A67C
Metallic silver|Bạc ánh kim|#C6CAD4 metal
Metallic gold|Vàng ánh kim|#E0B34A metal
Rose gold|Vàng hồng|#E3AE9F metal
Neon pink|Hồng neon|#FF4FA8
Neon green|Xanh lá neon|#7CF04E
Holographic|Hologram|#DCE8FA fx=holo`));
  reg('pattern', list(`
Solid color|Trơn|
Vertical stripes|Sọc dọc|
Horizontal stripes|Sọc ngang|
Pinstripe|Sọc mảnh|
Plaid|Kẻ caro|
Tartan|Kẻ tartan|
Gingham|Caro gingham|
Houndstooth|Răng chó|
Argyle|Ô trám argyle|
Polka dot|Chấm bi|
Floral print|Hoa|
Tropical print|Họa tiết nhiệt đới|
Paisley|Hoa văn paisley|
Leopard print|Da báo|
Zebra print|Ngựa vằn|
Cow print|Bò sữa|
Camouflage|Rằn ri|
Tie-dye|Tie-dye|
Ombre gradient|Chuyển màu ombre|
Color block|Phối mảng màu|
Checkerboard|Ô cờ|
Graphic print|In hình|
Typography print|In chữ|
Geometric print|Hình học|
Star print|Ngôi sao|
Heart print|Trái tim|
Lace pattern|Ren|
Embroidered|Thêu|
Sequined|Đính sequin|
Metallic sheen|Ánh kim|
Denim wash|Jean mài|
Quilted|Chần bông|
Ribbed knit|Len gân|
Cable knit|Len vặn thừng|
Sheer mesh|Lưới xuyên thấu|`));

  /* ===================== BIỂU CẢM, TƯ THẾ, ĐỘI HÌNH ===================== */
  reg('expr', list(`
Gentle smile|Mỉm cười dịu dàng|e=open m=smile
Bright happy smile|Cười tươi rạng rỡ|e=open m=grin x=blush br=up
Big laughing grin|Cười sảng khoái|e=arc m=laugh x=blush
Soft smirk|Nhếch môi nhẹ|e=half m=smirk
Playful wink|Nháy mắt tinh nghịch|e=wink m=grin x=blush
Shy blushing|Ngượng đỏ mặt|e=down m=wavy x=blush2 br=sad
Sweet innocent look|Ngây thơ ngọt ngào|e=big m=small x=blush br=up
Calm neutral|Điềm tĩnh|e=open m=flat
Cool chic expression|Lạnh lùng sang chảnh|e=half m=flat br=flat
Fierce charismatic gaze|Ánh mắt cuốn hút dữ dội|e=sharp m=flat br=angry
Confident stare|Nhìn thẳng tự tin|e=sharp m=smirk
Pouting lips|Chu môi|e=open m=pout br=sad
Cheeky tongue out|Lè lưỡi tinh quái|e=wink m=tongue
Surprised wide-eyed|Tròn mắt ngạc nhiên|e=wide m=o br=up
Dreamy soft gaze|Ánh nhìn mơ màng|e=half m=small x=spark
Melancholic sad look|Buồn man mác|e=down m=frown br=sad
Focused serious|Tập trung nghiêm túc|e=sharp m=flat br=flat
Flirty gaze|Ánh nhìn quyến rũ|e=half m=smirk x=blush br=up
Proud expression|Tự hào|e=closed m=smile br=up
Sleepy cute look|Buồn ngủ đáng yêu|e=sleepy m=small x=zzz
Excited cheering|Phấn khích reo hò|e=star m=laugh x=blush br=up
Mischievous grin|Cười ranh mãnh|e=half m=catgrin br=angry
Tearful emotional|Rưng rưng xúc động|e=big m=wavy x=tear br=sad
Blowing a kiss|Hôn gió|e=wink m=kiss x=heart`));
  reg('pose', list(`
Front standing pose|Đứng chính diện|
Three-quarter standing pose|Đứng nghiêng ba phần tư|
Hands on hips|Hai tay chống hông|
One hand on hip|Một tay chống hông|
Arms crossed|Khoanh tay|
Hands in pockets|Đút tay túi quần|
Peace sign near face|Giơ chữ V bên má|
Double peace sign|Hai tay chữ V|
Finger heart|Bắn tim ngón tay|
Hand heart|Hai tay ghép trái tim|
Cheek heart|Trái tim bên má|
Hand resting on chin|Chống cằm|
Touching hair gently|Chạm nhẹ lên tóc|
Waving hello|Vẫy tay chào|
Pointing at camera|Chỉ vào ống kính|
Looking over shoulder|Ngoái nhìn qua vai|
Tilting head cutely|Nghiêng đầu dễ thương|
Dynamic walking pose|Sải bước|
Mid-jump energetic pose|Bật nhảy|
Dancing pose|Nhảy múa|
Holding microphone|Cầm micro|
Singing passionately|Hát say sưa|
Leaning against wall|Tựa tường|
Sitting on chair|Ngồi ghế|
Sitting cross-legged|Ngồi xếp bằng|
Crouching streetwear pose|Ngồi xổm phong cách đường phố|
Reaching hand toward camera|Vươn tay về phía ống kính|
Back-to-camera glance|Quay lưng ngoái lại|`));
  reg('formation', list(`
Single straight line|Một hàng ngang|
V-formation|Đội hình chữ V|
Inverted V-formation|Chữ V ngược|
Diamond formation|Đội hình kim cương|
Triangle formation|Đội hình tam giác|
Pyramid tiered formation|Kim tự tháp nhiều tầng|
Two staggered rows|Hai hàng so le|
Three staggered rows|Ba hàng so le|
Diagonal line|Đường chéo|
Semicircle arc|Vòng cung bán nguyệt|
Full circle formation|Vòng tròn khép kín|
Center spotlight formation|Trung tâm tỏa sáng|
Split dual units|Tách hai nhóm nhỏ|
Pair symmetry|Cặp đôi đối xứng|
Clustered huddle|Quây sát bên nhau|
Back-to-back duo|Tựa lưng từng đôi|
Seated front standing back|Trước ngồi sau đứng|
Elevated stairs layout|Đứng trên bậc thang|
Asymmetric editorial spread|Bất đối xứng kiểu tạp chí|
Walking side-by-side|Bước đi sóng vai|
Runway stride formation|Sải bước sàn diễn|
Casual lounging group|Thư giãn thoải mái|
Dynamic action spread|Bung tỏa năng động|
Over-the-shoulder group glance|Cả nhóm ngoái nhìn|
Heart-shaped group pose|Xếp hình trái tim|`));

  /* Tra cứu theo tên gốc; thông số được đọc một lần rồi nhớ lại */
  const index = {};
  L.get = function (cat, id) {
    if (!index[cat]) index[cat] = new Map((L[cat] || []).map((x) => [x.id, x]));
    const it = index[cat].get(id);
    if (it && !it.p) it.p = parse(it.spec);
    return it || null;
  };
  L.has = (cat, id) => !!L.get(cat, id);
  L.un = (s) => String(s).replace(/_/g, ' ');
  L.name = (cat, id) => { const x = L.get(cat, id); return x ? x.name : id; };
  L.cats = (g) => (g === 'Nữ' ? { hair: 'hairF', top: 'topF', jacket: 'jacketF', bottom: 'bottomF', formal: 'formalF', trad: 'tradF' } : { hair: 'hairM', top: 'topM', jacket: 'jacketM', bottom: 'bottomM', formal: 'formalM', trad: 'tradM' });
})();
