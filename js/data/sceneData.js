/* 145 bối cảnh nền cho buổi chụp ảnh. Mỗi dòng: "tên gốc|tên hiển thị|fx=hiệu ứng động fg=lớp trước nhân vật".
   Hình vẽ của từng cảnh nằm ở js/sprites/backdropRenderer.js (khóa trùng tên gốc). */
(function () {
  const L = window.G.D.LOOK;
  const list = (g, txt) => txt.trim().split('\n').map((x) => { const [id, name, spec] = x.trim().split('|'); return { id, name, spec: spec || '', g, p: null }; });
  L.scene = [].concat(
    list('Đô thị & đời sống', `
Rainy city crosswalk night|Ngã tư đêm mưa|fx=rain
Luxury penthouse terrace|Sân thượng penthouse|fx=twinkle
Modern glass office lobby|Sảnh văn phòng kính|
Cozy sunlit bedroom|Phòng ngủ ngập nắng|fx=dust
Aesthetic sunlit bakery|Tiệm bánh đầy nắng|fx=dust
Retro American diner|Quán ăn kiểu Mỹ xưa|
Quiet vintage library|Thư viện cổ yên tĩnh|fx=dust
Art gallery exhibition hall|Phòng triển lãm tranh|
Train station platform sunset|Sân ga hoàng hôn|
Airport departure lounge|Sảnh chờ sân bay|
Underground parking garage|Hầm gửi xe|
Night amusement park ferris wheel|Vòng quay công viên đêm|fx=twinkle
Busy night market lanterns|Chợ đêm đèn lồng|fx=twinkle
Rooftop infinity pool|Hồ bơi vô cực tầng thượng|fx=glint
Classic velvet movie theater|Rạp phim ghế nhung|
Sunlit high school classroom|Lớp học ngập nắng|fx=dust
Cherry blossom schoolyard|Sân trường hoa anh đào|fx=petal
Seoul neon night street|Phố đêm neon Seoul|fx=twinkle
Tokyo bustling crosswalk|Ngã tư đông đúc Tokyo|
Retro arcade game center|Khu trò chơi điện tử xưa|fx=twinkle
Graffiti skatepark wall|Sân trượt ván graffiti|
Vintage vinyl cafe|Quán cà phê đĩa than|fx=dust
European cobblestone street|Phố lát đá châu Âu|
City skyline sunset rooftop|Sân thượng ngắm hoàng hôn|
Neon subway train interior|Toa tàu điện ngầm neon|
Night convenience store glow|Cửa hàng tiện lợi đêm|
Golden hour basketball court|Sân bóng rổ giờ vàng|
Abandoned industrial warehouse|Nhà kho bỏ hoang|fx=dust`),
    list('Văn hóa & địa danh', `
Traditional Korean Hanok village|Làng Hanok Hàn Quốc|
Kyoto green bamboo grove|Rừng trúc xanh Kyoto|fx=leaf
Japanese shrine torii gates|Cổng torii Nhật Bản|
Ancient Chinese lantern town|Cổ trấn đèn lồng Trung Hoa|fx=twinkle
Hoi An yellow lantern street|Phố đèn lồng Hội An|fx=twinkle
Parisian cafe balcony|Ban công cà phê Paris|
Mediterranean white cliff town|Thị trấn trắng Địa Trung Hải|fx=glint
Venetian canal twilight|Kênh đào Venice chạng vạng|fx=glint
Tropical luxury resort villa|Biệt thự nghỉ dưỡng nhiệt đới|fx=glint
London rainy vintage street|Phố cổ London ngày mưa|fx=rain
Grand European palace hall|Đại sảnh cung điện châu Âu|fx=dust`),
    list('Thiên nhiên', `
Autumn maple leaf park|Công viên lá phong mùa thu|fx=maple
Snowy winter village street|Phố làng tuyết trắng|fx=snow
Frozen lake winter sunrise|Bình minh trên hồ băng|fx=snow
Golden sunflower field|Cánh đồng hướng dương|
Cherry blossom riverside|Bờ sông hoa anh đào|fx=petal
Misty green tea hills|Đồi chè xanh mờ sương|
Dramatic rocky ocean cliff|Vách đá bên biển|fx=glint
Starry night mountain camp|Cắm trại đêm đầy sao|fx=twinkle
Tropical jungle waterfall|Thác nước rừng nhiệt đới|fx=spray
Pink sunset salt flat|Cánh đồng muối hoàng hôn hồng|
Windy coastal highway|Đường ven biển lộng gió|fx=glint
Botanical glass greenhouse|Nhà kính bách thảo|fx=leaf
Golden hour sandy beach|Bãi cát giờ vàng|fx=glint
Blooming lavender flower field|Cánh đồng oải hương|fx=petalv
Sunlit green forest meadow|Đồng cỏ trong rừng đầy nắng|fx=dust
Misty pine forest morning|Rừng thông sớm mờ sương|
Sunset desert sand dunes|Cồn cát sa mạc hoàng hôn|`),
    list('Kỳ ảo & concept MV', `
Floating cloud castle|Lâu đài trên mây|fx=twinkle
Neon cyberpunk skyline|Thành phố cyberpunk neon|fx=twinkle
Shattered mirror void|Hư không gương vỡ|fx=twinkle
Burning embers dark stage|Sân khấu tối tàn lửa|fx=ember
Flooded shallow water mirror|Mặt nước phản chiếu|fx=glint
Abandoned amusement park|Công viên bỏ hoang|
Misty Victorian rose garden|Vườn hồng Victoria mờ sương|fx=petalr
Outer space starry nebula|Tinh vân ngoài không gian|fx=twinkle
Giant glowing moon backdrop|Vầng trăng khổng lồ|fx=twinkle
Dreamy pastel carousel|Vòng ngựa gỗ pastel|fx=twinkle
Overgrown post-apocalyptic city|Thành phố hậu tận thế phủ cây|fx=leaf
Golden desert temple ruins|Phế tích đền vàng sa mạc|fx=dust
Cyberpunk rainy neon alley|Hẻm neon cyberpunk đêm mưa|fx=rain
Futuristic spaceship corridor|Hành lang tàu vũ trụ|
Moonlit gothic cathedral ruins|Phế tích nhà thờ dưới trăng|fx=twinkle
Enchanted glowing crystal forest|Rừng pha lê phát sáng|fx=twinkle
Dreamy underwater light beams|Đáy biển ánh sáng mộng mơ|fx=bubble`),
    list('Studio & tạp chí', `
Solid pastel studio backdrop|Phông trơn màu pastel|
Pure white seamless studio|Studio trắng liền phông|
Dramatic black lighting studio|Studio đen ánh sáng kịch tính|
Gradient sunset studio backdrop|Phông chuyển màu hoàng hôn|
Minimalist concrete studio|Studio bê tông tối giản|
Luxury velvet curtain backdrop|Phông rèm nhung sang trọng|
Floral arch studio set|Cổng hoa trong studio|fx=petal
Vintage antique room set|Phòng đồ cổ hoài niệm|fx=dust
Dreamy cloud sky studio|Studio mây trời mơ màng|
Infinite mirror reflection room|Phòng gương vô tận|
Neon LED frame studio|Studio khung đèn neon|
Geometric architectural studio|Studio khối kiến trúc|
Textured plaster studio wall|Tường vữa vân nổi|
Wrinkled muslin cloth backdrop|Phông vải muslin nhăn|
Satin silk draped backdrop|Phông lụa satin rủ|
Minimalist beige fabric studio|Studio vải be tối giản|
Artistic brushstroke canvas backdrop|Phông toan nét cọ|
Metallic foil reflector studio|Studio giấy bạc phản quang|fx=twinkle
Prism rainbow light studio|Studio ánh cầu vồng lăng kính|
Venetian blind shadow studio|Bóng rèm lá sách|
Window sunlight shadow wall|Bóng nắng cửa sổ trên tường|
Foggy spotlight silhouette studio|Studio khói và đèn rọi|
Cyber grid laser studio|Studio lưới laser|
Colorful paper roll studio|Studio cuộn giấy màu|
Magazine cover typography set|Bối cảnh chữ bìa tạp chí|
Minimalist white podium set|Bục trắng tối giản|
Transparent acrylic box studio|Studio khối acrylic trong suốt|
Glass blocks futuristic studio|Studio gạch kính tương lai|
Luxury marble pillar studio|Studio cột cẩm thạch|
Warm wooden panel studio|Studio vách gỗ ấm|
Checkered floor retro studio|Studio sàn caro cổ điển|
Retro CRT TV stack studio|Studio chồng tivi cổ|
Vintage film darkroom studio|Phòng tối rửa phim|
Giant floral sculpture set|Bối cảnh hoa khổng lồ|
Sparkling glitter curtain backdrop|Phông rèm kim tuyến|fx=twinkle
Pastel balloon aesthetic studio|Studio bong bóng pastel|`),
    list('Sân khấu', `
Open-air music festival stage|Sân khấu lễ hội ngoài trời|fx=confetti fg=crowd
World tour dome concert stage|Sân khấu mái vòm world tour|fx=twinkle fg=crowd
360-degree center arena stage|Sân khấu tròn giữa nhà thi đấu|fx=twinkle fg=crowd
Debut showcase media stage|Sân khấu showcase ra mắt|
Water splash summer festival stage|Sân khấu té nước mùa hè|fx=splash fg=crowd
Year-end countdown fireworks stage|Sân khấu pháo hoa cuối năm|fx=firework fg=crowd
Outdoor busking street stage|Góc phố hát rong|
Intimate jazz club stage|Sân khấu câu lạc bộ jazz|
Underground hip-hop club stage|Sân khấu hip-hop dưới hầm|fg=crowd
Classical symphony concert hall|Khán phòng giao hưởng|
Survival audition show stage|Sân khấu show sống còn|fx=twinkle
Grand award ceremony stage|Sân khấu lễ trao giải|fx=confetti
Packed stadium concert stage|Sân khấu sân vận động kín chỗ|fx=twinkle fg=crowd
Music show LED stage|Sân khấu LED show âm nhạc|fx=twinkle fg=crowd
Rooftop night showcase stage|Sân khấu tầng thượng ban đêm|fx=twinkle
Cozy acoustic live stage|Sân khấu acoustic ấm cúng|fx=twinkle
Colorful fanmeeting stage|Sân khấu họp fan sắc màu|fx=confetti fg=crowd`),
    list('Sự kiện & hậu trường', `
Movie premiere red carpet|Thảm đỏ ra mắt phim|fx=flash
Film festival grand staircase|Bậc thang liên hoan phim|fx=flash
Luxury brand pop-up event|Sự kiện pop-up thương hiệu|
VIP gala dinner ballroom|Đại tiệc gala VIP|fx=twinkle
Charity auction banquet hall|Tiệc đấu giá từ thiện|
Pop-up album exhibition gallery|Triển lãm album pop-up|
VIP artist waiting lounge|Phòng chờ nghệ sĩ VIP|
TV variety show colorful studio|Trường quay show giải trí|
Late-night talk show set|Trường quay talk show đêm|
Radio broadcast live booth|Phòng phát thanh trực tiếp|
Fan sign event long table|Bàn dài buổi ký tặng|
Live streaming studio corner|Góc phát trực tiếp|
Film set behind-the-scenes|Hậu trường phim trường|
Red carpet press wall|Tường báo chí thảm đỏ|fx=flash
Press conference media backdrop|Phông họp báo|fx=flash
Luxury fashion week runway|Sàn diễn tuần lễ thời trang|fx=flash
Dance practice mirror room|Phòng tập nhảy gương lớn|
Backstage dressing room vanity|Phòng trang điểm hậu trường|
Recording studio vocal booth|Phòng thu âm|`),
  );
})();
