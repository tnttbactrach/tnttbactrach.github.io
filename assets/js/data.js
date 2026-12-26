/* =====================================================================
   NỘI DUNG WEBSITE – Ban Truyền thông chỉ cần sửa file này.
   ---------------------------------------------------------------------
   Thêm bài mới: chép một khối { ... } trong POSTS, đổi id (không dấu,
   không trùng), tiêu đề, ngày, nội dung. Ảnh để trong assets/img/photos/.
     image   : ảnh đại diện (bỏ trống thì web tự làm bìa bằng chữ)
     caption : chú thích ảnh đại diện
     photos  : danh sách ảnh hiện thành lưới cuối bài
     event   : { date: "YYYY-MM-DD", place: "..." } để hiện ô "Sắp diễn ra"
   ===================================================================== */

window.SITE = {
  pre: "Xứ đoàn Thiếu Nhi Thánh Thể",
  name: "Giuse Đặng Đình Viên",
  fullName: "Xứ Đoàn TNTT Giuse Đặng Đình Viên",
  parish: "Giáo xứ Đền Thánh Bác Trạch",
  shrine: "Đền Thánh kính Lòng Chúa Thương Xót Bác Trạch",
  address: "Xã Tây Tiền Hải, tỉnh Hưng Yên (trước 7/2025: xã Vân Trường, huyện Tiền Hải, tỉnh Thái Bình)",
  founded: 2014,
  followers: "3.500+",
  phone: "039 802 8282",
  phoneHref: "tel:+84398028282",
  email: "tntndenthanhbactrach@gmail.com",
  facebook: "https://www.facebook.com/tnttbactrach",
  youtube: "https://www.youtube.com/user/donghuongbactrach",
  website: "https://tnttbactrach.github.io",
  logo: "assets/img/logo-256.png",
  logoLarge: "assets/img/logo-xu-doan.jpg",
  /* Ban Điều hành điền giờ thực tế vào "time" */
  schedule: [
    { day: "Chúa nhật", text: "Thánh lễ thiếu nhi, sinh hoạt ngành", time: "" },
    { day: "Chúa nhật", text: "Học Giáo lý theo lớp", time: "" },
    { day: "Định kỳ", text: "Họp Huynh trưởng – Dự trưởng – Giáo lý viên", time: "" }
  ]
};

window.CATEGORIES = {
  "tin-xu-doan": "Tin Xứ đoàn",
  "thong-bao": "Thông báo",
  "phung-vu": "Phụng vụ",
  "guong-thanh": "Gương thánh",
  "gioi-thieu": "Giới thiệu"
};

/* Sự kiện riêng của Xứ đoàn (ngày hội, trại, họp…). Các lễ phụng vụ (Kitô Vua,
   Tử Đạo Việt Nam, Giáng Sinh, Bổn mạng Xứ đoàn 21/8…) đã được assets/js/lich.js
   tự tính cho mọi năm nên KHÔNG cần ghi ở đây. */
window.FEASTS = [
  { date: "2026-11-15", name: "Ngày hội “Ngọn lửa tri ân” của Xứ đoàn" },
  { date: "2026-12-25", name: "Giáng Sinh 2026 – Hang đá & bốc quà của Xứ đoàn" }
];

var P = "assets/img/photos/";

window.GALLERY = [
  { src: P + "hoa-man-coi-em-nho.jpg", caption: "Một bông hoa mân côi nhỏ, một lời kinh dâng Mẹ", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-tap-the.jpg", caption: "Cả Xứ đoàn trước Đền Thánh", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-bang-hoa.jpg", caption: "Tấm bảng phủ kín hoa của các đoàn sinh", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-gan-hoa.jpg", caption: "Gắn thêm một bông hoa lên cây", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-huynh-truong.jpg", caption: "Huynh trưởng chỉnh khăn cho các em", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-viet-hoa.jpg", caption: "Viết tên mình lên cánh hoa", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-canh-hoa.jpg", caption: "Mỗi cánh hoa ghi tên một đoàn sinh", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-lop-hoc.jpg", caption: "Một lớp Giáo lý cùng khoe hoa", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-nu-cuoi.jpg", caption: "Nụ cười tháng Mân Côi", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-doan-sinh.jpg", caption: "Các chị lớn cùng góp hoa", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-xep-hang.jpg", caption: "Chờ đến lượt dâng hoa", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "hoa-man-coi-tap-the-2.jpg", caption: "Ảnh lưu niệm tháng Mân Côi", album: "Hoa mân côi dâng Mẹ" },
  { src: P + "nen-duc-me-cau-nguyen.jpg", caption: "Chắp tay trước tượng Đức Mẹ", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-thieu-nhi.jpg", caption: "Các em nhỏ cầu nguyện trong đêm", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-ngon-nen.jpg", caption: "Ngọn nến lung linh trên sân Đền Thánh", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-tuong-me.jpg", caption: "Đài Đức Mẹ trong đêm", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-em-gai.jpg", caption: "Lặng lẽ bên hàng nến", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-toan-canh.jpg", caption: "Toàn cảnh giờ kinh dưới chân Mẹ", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nen-duc-me-hang-nen.jpg", caption: "Những hàng nến xếp thành lời nguyện", album: "Ánh nến tháng Mân Côi" },
  { src: P + "chuoi-man-coi.jpg", caption: "Tràng hạt trong tay", album: "Ánh nến tháng Mân Côi" },
  { src: P + "nha-tho-thieu-nhi.jpg", caption: "Thiếu nhi trong thánh đường", album: "Thánh đường" },
  { src: P + "nha-tho-cung-thanh.jpg", caption: "Cung thánh Đền Thánh Bác Trạch", album: "Thánh đường" },
  { src: P + "poster-y-luc-song-thang-11.jpg", caption: "Ý lực sống tháng 11", album: "Ấn phẩm" }
];

window.POSTS = [
/* ------------------------------------------------------------------ */
{
  id: "ngon-lua-tri-an-15-11-2026",
  title: "“Ngọn lửa tri ân” – ngày hội của Xứ đoàn, Chúa nhật 15/11",
  category: "thong-bao",
  date: "2026-11-10",
  author: "Ban Điều hành Xứ đoàn",
  event: { date: "2026-11-15", place: "Đền Thánh Bác Trạch", time: "07:15" },
  image: P + "fb/2026/2026-11-10_42278399_1.jpg",
  caption: "Áp-phích chính thức ngày hội “Ngọn lửa tri ân” – Cuộc thi Báo tường 20/11",
  lead: "Tháng 11 về mang theo hơi ấm của lòng biết ơn. Xứ đoàn tổ chức ngày hội “Ngọn lửa tri ân” với chủ đề “Con nước trôi đi – Ân tình ở lại” để cảm ơn quý Cha, quý Thầy, quý Dì, quý Giáo lý viên và các anh chị Huynh trưởng.",
  tags: ["Ngọn lửa tri ân", "Tháng 11", "Tri ân", "20/11"],
  fb: "https://www.facebook.com/tnttbactrach/posts/pfbid02oJiQ5PqwHFiZNrp4wuiu1tfnQTJoE76sQpiVPdozHfMPxaA4oKfXZFid1MnT8T6al",
  fbDate: "10/11/2026",
  body: `
<p>Tháng 11 là tháng của lòng biết ơn và tình hiệp nhất. Để bày tỏ tâm tình tri ân với quý Cha, quý Thầy, quý Dì, quý Giáo lý viên và các bạn Huynh trưởng nhân dịp Ngày Nhà giáo Việt Nam 20/11, Xứ đoàn Giuse Đặng Đình Viên tổ chức chương trình đặc biệt mang chủ đề <strong>“Ngọn lửa tri ân”</strong> (<em>Con nước trôi đi – Ân tình ở lại</em>), hướng tới ba tinh thần: <strong>Kết nối yêu thương – Sống lửa tin yêu – Phục vụ hy sinh</strong>.</p>

<table>
  <tr><th>Giờ</th><th>Nội dung</th></tr>
  <tr><td>07:15</td><td>Tập trung, ổn định</td></tr>
  <tr><td>07:45 – 08:00</td><td>Nghi thức chào cờ, nhảy múa cử điệu và sinh hoạt tập thể</td></tr>
  <tr><td>08:35 – 09:35</td><td>Phần thi Báo tường đầy sáng tạo và ý nghĩa</td></tr>
  <tr><td>09:40 – 10:05</td><td>Phút dâng tâm tình biết ơn và trao quà trang trọng gửi quý Cha, quý Thầy, quý Dì cùng Ban phụ trách</td></tr>
  <tr><td>10:30</td><td>Bữa cơm thân mật gắn kết toàn thể Xứ đoàn</td></tr>
</table>

<p><strong>Thời gian:</strong> Chúa nhật, ngày 15 tháng 11 năm 2026.<br><strong>Địa điểm:</strong> Đền Thánh Bác Trạch.</p>

<p>Các đội đang gấp rút hoàn thiện báo tường. Mỗi tờ báo là một lời cảm ơn được vẽ, được viết bằng chính đôi tay các em. Xứ đoàn mong quý phụ huynh đưa các con đến đúng giờ và, nếu có thể, nán lại cùng chung vui.</p>

<p>Xin mọi người cùng hiệp ý cầu nguyện để ngày hội diễn ra tốt đẹp, để ngọn lửa yêu thương và hiệp nhất được thắp lên trong mỗi người.</p>

<p class="note">Ngày hội đã diễn ra trọn vẹn với hơn 200 khung hình lưu niệm: <a href="bai-viet.html?id=2026-11-16-ngon-lua-tri-an-bao-tuong-20-11">xem bài tường thuật và bộ ảnh “Ngọn lửa tri ân”</a>.</p>

<p class="hashtags">#XứĐoànGiuseĐặngĐìnhViên #NgọnLửaTriÂn #denthanhbactrach #TNTT</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "le-kito-vua-bon-mang-tntt-2026",
  title: "Chúa Kitô Vua – ngày lễ Bổn mạng của mọi đoàn sinh",
  category: "phung-vu",
  date: "2026-11-11",
  author: "Ban Truyền thông",
  image: P + "nha-tho-cung-thanh.jpg",
  caption: "Cung thánh Đền Thánh Bác Trạch",
  lead: "Chúa nhật 22/11 khép lại năm Phụng vụ với lễ Chúa Giêsu Kitô, Vua Vũ Trụ. Phong trào Thiếu Nhi Thánh Thể nhận Chúa Kitô Vua làm Bổn mạng, nên với chúng mình đây là ngày lễ của nhà.",
  tags: ["Kitô Vua", "Bổn mạng", "Phụng vụ"],
  body: `
<p>Chúa nhật cuối cùng của năm Phụng vụ, Giáo hội mừng kính Đức Giêsu Kitô, Vua Vũ Trụ. Năm nay lễ trọng rơi vào Chúa nhật 22/11/2026. Với mỗi em đeo khăn Thiếu Nhi Thánh Thể, đây còn là ngày Bổn mạng của cả Phong trào.</p>

<p>Tin Mừng năm A (Mt 25,31-46) vẽ ra một vị Vua rất lạ: Ngài không đòi người ta cúi chào, nhưng tự nhận mình là người đói, người khát, người khách lạ, người đau yếu và người bị tù đày.</p>

<blockquote>Mỗi lần các ngươi làm như thế cho một trong những anh em bé nhỏ nhất của Ta, là các ngươi đã làm cho chính Ta.<cite>Mt 25,40</cite></blockquote>

<p>Vì thế, mừng Chúa là Vua không chỉ ở trong nhà thờ. Đó còn là chuyện nhường phần quà vặt cho em nhỏ, đến thăm ông bà neo đơn trong xóm đạo, hay kiên nhẫn chỉ bài cho một bạn học chậm hơn mình.</p>

<h3>Bài đọc Thánh lễ</h3>
<table>
  <tr><td>Bài đọc I</td><td>Ed 34,11-12.15-17</td></tr>
  <tr><td>Đáp ca</td><td>Tv 22</td></tr>
  <tr><td>Bài đọc II</td><td>1 Cr 15,20-26.28</td></tr>
  <tr><td>Tin Mừng</td><td>Mt 25,31-46</td></tr>
</table>

<h3>Bốn khẩu hiệu, bốn cách tôn Chúa làm Vua</h3>
<p><strong>Cầu nguyện</strong>: mỗi tối trong tuần đọc một kinh Lạy Cha, xin Nước Chúa trị đến trong gia đình mình. <strong>Rước Lễ</strong>: chuẩn bị tâm hồn để rước Chúa sốt sắng trong Thánh lễ Chúa nhật 22/11. <strong>Hy sinh</strong>: bớt một món mình thích để dành cho người cần hơn. <strong>Làm việc tông đồ</strong>: làm một việc tốt cho “anh em bé nhỏ nhất” mà không cần ai biết.</p>

<p>Xin Chúa Kitô Vua chúc lành cho các em thiếu nhi, các Huynh trưởng, Dự trưởng và quý phụ huynh của Xứ đoàn.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "mua-vong-2026-nam-b",
  title: "Mùa Vọng bắt đầu ngày 29/11: thắp từng ngọn nến, dọn từng góc lòng",
  category: "phung-vu",
  date: "2026-11-10",
  author: "Ban Giáo lý",
  image: P + "nen-duc-me-hang-nen.jpg",
  caption: "Ảnh: đêm cầu nguyện tháng Mân Côi tại Đền Thánh",
  lead: "Chúa nhật 29/11/2026 mở đầu Mùa Vọng và năm Phụng vụ mới, năm B. Bốn tuần ngắn ngủi để chờ Chúa đến – và để mỗi em làm một việc nhỏ mỗi tuần.",
  tags: ["Mùa Vọng", "Năm B", "Giáng Sinh"],
  body: `
<p>Mùa Vọng là bốn tuần chờ đợi. Chúng ta chuẩn bị mừng ngày Con Thiên Chúa sinh ra tại Bê-lem, đồng thời hướng lòng về ngày Chúa trở lại. Năm nay Mùa Vọng bắt đầu từ Chúa nhật 29/11/2026. Năm Phụng vụ mới là năm B, các Chúa nhật Thường niên sẽ đọc chủ yếu Tin Mừng theo thánh Máccô.</p>

<blockquote>Anh em phải coi chừng, phải tỉnh thức, vì anh em không biết khi nào thời ấy đến.<cite>Mc 13,33 – Chúa nhật I Mùa Vọng</cite></blockquote>

<p>Vòng hoa Mùa Vọng có bốn cây nến, mỗi Chúa nhật thắp thêm một cây. Cây nến hồng được thắp vào Chúa nhật thứ ba, ngày Gaudete, nhắc chúng ta hãy vui lên vì Chúa đã gần đến.</p>

<h3>Mỗi tuần một việc nhỏ</h3>
<table>
  <tr><td>Tuần I · 29/11</td><td>Trước khi ngủ, dành ba phút nhìn lại một ngày và cảm ơn Chúa.</td></tr>
  <tr><td>Tuần II · 06/12</td><td>Xin lỗi và làm hòa với một người mình đã làm buồn.</td></tr>
  <tr><td>Tuần III · 13/12</td><td>Tặng ai đó một niềm vui: một lời khen, một lần giúp đỡ.</td></tr>
  <tr><td>Tuần IV · 20/12</td><td>Đi xưng tội và góp một phần quà cho bạn nghèo.</td></tr>
</table>

<p class="note">Tại Xứ đoàn, mỗi đội sẽ làm một vòng hoa Mùa Vọng nhỏ. Việc tốt các em làm được trong tuần sẽ ghi lên ngôi sao giấy, gắn quanh hang đá dịp Giáng Sinh.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "y-luc-song-thang-11-2026",
  title: "Ý lực sống tháng 11: cầu cho các linh hồn và các Giáo lý viên",
  category: "phung-vu",
  date: "2026-11-01",
  author: "Ban Truyền thông",
  image: P + "poster-y-luc-song-thang-11.jpg",
  imageFit: "contain",
  caption: "Ấn phẩm Ý lực sống tháng 11 của Xứ đoàn",
  lead: "“Xin cho các linh hồn được nghỉ yên muôn đời, và xin Chúa ban sức mạnh cho các Giáo lý viên để luôn đồng hành cùng thiếu nhi.”",
  tags: ["Ý lực sống", "Tháng 11", "Giáo lý viên"],
  fb: "https://www.facebook.com/tnttbactrach/posts/pfbid02giokQfY4mo5Nt6gLSt2ftKdrqUDcmV6xjpZHJCEWqXZYqfaE4tcQTj8jRLpbf5yul",
  fbDate: "06/11/2026",
  body: `
<p>Tháng 11, Giáo hội dành riêng để cầu nguyện cho những người đã ra đi trước chúng ta. Năm nay Xứ đoàn thêm vào ý nguyện ấy một lời cầu cho những người đang âm thầm ở bên các em mỗi Chúa nhật: các Giáo lý viên.</p>

<p>Ý lực sống tháng này gói trong ba chữ: <strong>Cầu nguyện – Hiệp thông – Loan truyền</strong>.</p>

<h3>Cầu nguyện</h3>
<p>Mỗi tối, cùng ông bà cha mẹ đọc một kinh cho các linh hồn. Hỏi bố mẹ tên thánh của ông bà, tổ tiên đã khuất và ghi vào sổ cầu nguyện của mình.</p>

<h3>Hiệp thông</h3>
<p>Khi đọc kinh cho người đã khuất, chúng ta vẫn nối kết với họ trong Chúa. Đó là mầu nhiệm các thánh thông công: Giáo hội là một gia đình, gồm người còn sống, người đang được thanh luyện và các thánh trên trời.</p>

<h3>Loan truyền</h3>
<p>Một lời cảm ơn gửi thầy cô Giáo lý, một tấm thiệp tự làm, hay đơn giản là học bài đầy đủ – cũng là cách các em đáp lại công lao của những người đã trao đức tin cho mình.</p>

<blockquote>Thầy là sự sống lại và là sự sống. Ai tin vào Thầy, thì dù đã chết, cũng sẽ được sống.<cite>Ga 11,25</cite></blockquote>
`
},
/* ------------------------------------------------------------------ */
{
  id: "hoa-man-coi-dang-me-2026",
  title: "Hoa mân côi dâng Mẹ: khi cả Xứ đoàn cùng kết một cây hoa",
  category: "tin-xu-doan",
  date: "2026-11-01",
  author: "Ban Truyền thông",
  image: P + "hoa-man-coi-em-nho.jpg",
  caption: "Một bông hoa nhỏ, một lời kinh dâng Mẹ",
  lead: "Suốt tháng Mân Côi, mỗi lời kinh, mỗi việc tốt của các em được viết lên một bông hoa giấy. Đến cuối tháng, tấm bảng trước Đền Thánh đã phủ kín hoa.",
  tags: ["Hoa mân côi", "Tháng 10", "Đức Mẹ"],
  photos: ["hoa-man-coi-tap-the.jpg", "hoa-man-coi-bang-hoa.jpg", "hoa-man-coi-gan-hoa.jpg", "hoa-man-coi-huynh-truong.jpg", "hoa-man-coi-viet-hoa.jpg", "hoa-man-coi-canh-hoa.jpg", "hoa-man-coi-lop-hoc.jpg", "hoa-man-coi-nu-cuoi.jpg", "hoa-man-coi-xep-hang.jpg"],
  body: `
<p>Tháng 10 là tháng Mân Côi. Năm nay Xứ đoàn mở “Chiến dịch thi đua: Hoa mân côi dâng Mẹ”. Luật chơi rất đơn giản: mỗi chuỗi kinh, mỗi việc tốt được đổi lấy một bông hoa giấy. Các em ghi tên, ngành và lớp lên cánh hoa, rồi tự tay gắn lên tấm bảng có hình cây lớn.</p>

<p>Cái cây trên bảng ban đầu chỉ có cành. Rồi từng bông hồng, bông vàng, bông xanh nối nhau xuất hiện. Các em nhỏ cúi xuống bàn, nắn nót viết tên lên cánh hoa; các anh chị lớn giúp em gắn lên những cành cao.</p>

<blockquote>Một bông hoa thì nhỏ. Cả Xứ đoàn cùng góp thì thành một vườn hoa dâng Mẹ.</blockquote>

<p>Tấm bảng phủ kín hoa được đặt trước cửa Đền Thánh, và cả Xứ đoàn cùng chụp ảnh lưu niệm bên nhau. Đó là món quà của thiếu nhi Bác Trạch dâng lên Mẹ trong tháng Mân Côi năm nay.</p>

<p>Xứ đoàn cảm ơn các anh chị Huynh trưởng, Giáo lý viên đã theo sát các em suốt tháng, và cảm ơn quý phụ huynh đã cùng con lần chuỗi mỗi tối ở nhà.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "anh-nen-thang-man-coi-2026",
  title: "Ánh nến dưới chân Mẹ",
  category: "tin-xu-doan",
  date: "2026-10-18",
  author: "Ban Truyền thông",
  image: P + "nen-duc-me-cau-nguyen.jpg",
  caption: "Giờ kinh tối bên đài Đức Mẹ, sân Đền Thánh Bác Trạch",
  lead: "Một tối tháng Mân Côi, sân Đền Thánh tắt đèn. Chỉ còn những ngọn nến nhỏ, tượng Đức Mẹ sáng giữa khoảng tối, và tiếng kinh của các em.",
  tags: ["Tháng Mân Côi", "Cầu nguyện", "Đức Mẹ"],
  photos: ["nen-duc-me-tuong-me.jpg", "nen-duc-me-thieu-nhi.jpg", "nen-duc-me-ngon-nen.jpg", "nen-duc-me-em-gai.jpg", "nen-duc-me-toan-canh.jpg", "nen-duc-me-hang-nen.jpg", "chuoi-man-coi.jpg"],
  body: `
<p>Những hàng nến được xếp ngay ngắn trên nền sân. Thiếu nhi và phụ huynh quây quần trước đài Đức Mẹ. Các em nhỏ chắp tay, ánh nến hắt lên những gương mặt rất trẻ.</p>

<p>Từng chục kinh Kính Mừng nối nhau trong bóng tối, đơn sơ như chính tràng hạt các em cầm trên tay.</p>

<blockquote>Lạy Mẹ, xin dạy chúng con biết cầu nguyện như Mẹ: đơn sơ, kiên trì và tin tưởng.</blockquote>

<p>Giữa bóng tối, mỗi người chỉ cần giữ một ngọn nến nhỏ là đủ thắp sáng cả sân nhà thờ. Mong rằng đức tin của các em cũng sẽ như thế.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "le-cac-thanh-tu-dao-viet-nam-2026",
  title: "24/11: mừng các Thánh Tử Đạo Việt Nam, trong đó có Cha thánh Bổn mạng của chúng ta",
  category: "guong-thanh",
  date: "2026-11-09",
  author: "Ban Truyền thông",
  image: P + "hoa-man-coi-tap-the-2.jpg",
  caption: "Thiếu nhi Xứ đoàn trước Đền Thánh Bác Trạch",
  lead: "Ngày 24/11, Giáo hội Việt Nam mừng kính 117 vị Thánh Tử Đạo. Một trong số các ngài là Cha thánh Giuse Đặng Đình Viên – vị Bổn mạng mà Xứ đoàn hãnh diện mang tên.",
  tags: ["Tử Đạo Việt Nam", "24/11", "Bổn mạng"],
  body: `
<p>Ngày 19/6/1988, Đức Thánh Cha Gioan Phaolô II tôn phong 117 vị Tử Đạo Việt Nam lên bậc Hiển Thánh. Các ngài là giám mục, linh mục, thầy giảng và rất nhiều giáo dân: người cha, người mẹ, người lính, người nông dân. Lễ kính các ngài được cử hành ngày 24/11 hằng năm; năm nay là Thứ Ba, 24/11/2026.</p>

<p>Trong danh sách ấy có Cha thánh Giuse Đặng Đình Viên. Ngài đã tự bước ra nộp mình để quân lính thôi tra tấn một cậu bé không chịu khai nơi Cha ẩn trốn. Một mục tử dám hy sinh vì người bé nhỏ – đó là hình mẫu mà mỗi Huynh trưởng và mỗi đoàn sinh của Xứ đoàn được mời gọi noi theo. <a href="bai-viet.html?id=cha-thanh-giuse-dang-dinh-vien">Đọc tiểu sử Cha thánh</a>.</p>

<blockquote>Máu các vị tử đạo là hạt giống trổ sinh các Kitô hữu.<cite>Tertullianô</cite></blockquote>

<h3>Thiếu nhi mừng lễ thế nào?</h3>
<p>Tìm hiểu một vị thánh tử đạo trùng tên thánh của mình hoặc của người trong nhà. Cùng gia đình đọc kinh cầu các Thánh Tử Đạo trong tuần. Can đảm làm dấu Thánh Giá trước bữa ăn, kể cả khi đang ở ngoài. Và nếu có thể, hiệp dâng Thánh lễ ngày 24/11 cùng cộng đoàn giáo xứ.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "cha-thanh-giuse-dang-dinh-vien",
  title: "Cha thánh Giuse Đặng Đình Viên – “Tôi mừng quá không cầm nổi nước mắt”",
  category: "guong-thanh",
  date: "2026-11-08",
  author: "Ban Truyền thông",
  image: "assets/img/logo-xu-doan.jpg",
  imageFit: "contain",
  caption: "Hình Cha thánh trên biểu trưng của Xứ đoàn",
  lead: "Mười sáu năm làm cha xứ, nhiều năm sống trốn tránh, và một ngày tự bước ra để cứu một cậu bé. Câu chuyện của vị Bổn mạng Xứ đoàn.",
  tags: ["Thánh Giuse Đặng Đình Viên", "Bổn mạng", "Tử đạo"],
  source: { text: "Tư liệu: “Ngày 21/8: Thánh Giu-se Đặng Đình Viên – Linh mục”, Tổng Giáo phận Hà Nội (theo tài liệu của Đức Hồng y Giuse Maria Trịnh Văn Căn).", url: "https://www.tonggiaophanhanoi.org/ngay-21-8-thanh-giuse-dang-dinh-vien-linh-muc-1787-1838/" },
  body: `
<p>Cha Giuse Đặng Đình Viên quê làng Tiên Chu, tỉnh Hưng Yên. Thuở nhỏ ngài được gửi về quê ngoại ở họ Vân để đi học. Cha mẹ mất sớm, ngài dâng mình cho Chúa và được thụ phong linh mục năm 1821 tại Lục Thủy, Nam Định.</p>

<h2>“Ông ta như chim, bắt sao nổi”</h2>
<p>Hai năm sau, ngài được cử làm cha xứ họ Bắc (các họ đạo vùng Bắc Ninh) và ở đó suốt mười sáu năm. Cha nổi tiếng đạo đức, can đảm, đi làm phúc cho các họ lân cận và cả những làng chưa biết Chúa. Khi lệnh cấm đạo ban ra, tên ngài có trong sắc chỉ truy nã. Cha phải trốn từ làng này sang làng khác, đến nỗi các quan phải than: “Ông ta như chim, bắt sao nổi”.</p>

<h2>Bước ra từ vườn mía</h2>
<p>Cuối cùng, chính người trong họ hàng chỉ điểm. Lính vây nhà nơi Cha ẩn náu. Không tìm thấy Cha, họ tra tấn cậu con trai chủ nhà. Cậu bé chỉ kêu: “Xin Đức Mẹ giúp sức cho tôi”, nhất định không khai. Nghe tiếng kêu ấy, Cha từ vườn mía bước ra:</p>
<blockquote>Tôi là đạo trưởng Viên các ông đang tìm bắt, đừng làm khổ cậu bé này nữa.</blockquote>
<p>Hôm ấy là ngày 1/8/1838.</p>

<h2>“Chết thì chết, tôi không khóa quá”</h2>
<p>Bị giam ở Hưng Yên, Cha chịu nhiều tra khảo. Quan khuyên bước qua Thánh Giá để được tha, Cha đáp: “Chết thì chết, tôi không khóa quá. Tôi là đạo trưởng mà khóa quá thì còn ai theo đạo nữa”. Có người khen tướng mạo Cha khôi ngô, đáng làm quan; Cha hiểu đó là cám dỗ và chọn Thánh Giá. Một trong hai người đã nộp Cha đến xin lỗi, Cha vui vẻ tha thứ.</p>

<h2>Ngày 21/8/1838</h2>
<p>Trên đường ra pháp trường, Cha rơi nước mắt. Người ta tưởng Cha sợ, Cha nói: “Tôi không sợ chết đâu, tôi mừng quá không cầm nổi nước mắt”. Trước giờ chết, Cha lại tha cho hai người đã nộp mình và khuyên họ đi xưng tội.</p>

<p>Cha được Đức Lêô XIII phong Chân phước ngày 27/5/1900 và Đức Gioan Phaolô II phong Hiển thánh ngày 19/6/1988. Lễ nhớ ngài ngày 21/8, cũng là ngày Bổn mạng của Xứ đoàn.</p>

<p><em>Lạy Thánh Giuse Đặng Đình Viên, xin cầu cho chúng con.</em></p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "gioi-thieu-xu-doan",
  title: "Xứ đoàn Giuse Đặng Đình Viên: mười hai năm lớn lên cùng các em",
  category: "gioi-thieu",
  date: "2026-11-07",
  author: "Ban Truyền thông",
  image: P + "hoa-man-coi-tap-the.jpg",
  caption: "Xứ đoàn trước Đền Thánh Bác Trạch, tháng Mân Côi 2026",
  lead: "Thành lập năm 2014, Xứ đoàn Thiếu Nhi Thánh Thể của Giáo xứ Đền Thánh Bác Trạch giáo dục các em qua học Giáo lý, cầu nguyện và các hoạt động tình nguyện.",
  tags: ["Giới thiệu", "Xứ đoàn"],
  body: `
<p>Xứ đoàn Thiếu Nhi Thánh Thể Giuse Đặng Đình Viên là cộng đoàn thiếu nhi của Giáo xứ Đền Thánh Bác Trạch, thành lập năm 2014. Mục tiêu của Xứ đoàn là giáo dục và giúp thế hệ trẻ lớn lên trong đức tin, qua việc học Giáo lý, sinh hoạt và các hoạt động tình nguyện.</p>

<p>Phong trào Thiếu Nhi Thánh Thể lấy Chúa Giêsu Thánh Thể làm trung tâm và nhận Chúa Kitô Vua làm Bổn mạng. Đoàn sinh được tập sống bốn điều: cầu nguyện, rước lễ, hy sinh và làm việc tông đồ.</p>

<p>Mỗi Chúa nhật, sân Đền Thánh lại rộn ràng tiếng hát, tiếng trò chơi và cả những giờ học Giáo lý nghiêm túc. Đồng hành cùng các em là Cha xứ, quý Thầy, quý Dì, các Giáo lý viên, Huynh trưởng, Dự trưởng và quý phụ huynh.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "chia-tay-thay-xu-gioakim",
  title: "Lời tri ân và chia tay Thầy xứ Gioakim",
  category: "tin-xu-doan",
  date: "2026-09-13",
  author: "Xứ đoàn Giuse Đặng Đình Viên",
  lead: "Tạm biệt một người thầy, một người đồng hành luôn là khoảnh khắc đong đầy cảm xúc. Xứ đoàn gửi lời cảm ơn Thầy Gioakim trước khi Thầy bước vào chặng đường sứ vụ mới.",
  tags: ["Tri ân", "Chia tay"],
  body: `
<p>Cảm ơn Thầy vì những ngày tháng qua đã không quản ngại khó khăn, dành trọn tâm huyết và tình thương để chăm lo cho từng em thiếu nhi, nâng đỡ các Huynh trưởng chúng con. Cảm ơn những lời dạy bảo chân thành, những nụ cười ấm áp và sự bao dung Thầy dành cho những vụng dại, thiếu sót của chúng con.</p>
<p>Nay Thầy chuẩn bị bước tiếp trên chặng đường sứ vụ mới. Xứ đoàn kính chúc Thầy dồi dào sức khỏe, luôn vui và bình an trong tình yêu của Chúa.</p>
<p>Dù ở đâu, kỷ niệm về Thầy vẫn ở lại trong tim mỗi người chúng con. Xin Thầy nhớ đến Xứ đoàn nhỏ bé này trong lời cầu nguyện, và chúng con cũng luôn cầu chúc cho Thầy trên mọi nẻo đường.</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "mung-sinh-nhat-cha-xu-vinh-son",
  title: "Mừng sinh nhật Cha xứ Vinh Sơn",
  category: "tin-xu-doan",
  date: "2026-09-12",
  author: "Xứ đoàn Giuse Đặng Đình Viên",
  lead: "Ngày 12/9, cùng toàn thể Giáo xứ, Xứ đoàn dâng lời tạ ơn Thiên Chúa vì quà tặng sự sống và sứ vụ Ngài trao cho Cha xứ Vinh Sơn.",
  tags: ["Cha xứ", "Sinh nhật"],
  body: `
<p>Hôm nay, ngày 12 tháng 9, hòa chung niềm vui cùng toàn thể Giáo xứ, chúng con dâng lên Thiên Chúa lời tạ ơn vì quà tặng cuộc sống và sứ vụ Ngài ban cho Cha xứ Vinh Sơn. Cảm ơn Cha vì sự tận tụy, những hy sinh thầm lặng và tình thương Cha luôn dành cho đoàn con.</p>
<p>Nguyện xin Thiên Chúa, qua lời chuyển cầu của Đức Mẹ Maria và Thánh Quan thầy Vinh Sơn, ban cho Cha dồi dào sức khỏe, bình an và ân sủng để tiếp tục dìu dắt đoàn chiên. Chúng con kính chúc Cha một ngày sinh nhật thật ấm áp và tràn đầy niềm vui!</p>
`
},
/* ------------------------------------------------------------------ */
{
  id: "khai-giang-thang-cap-2026-2027",
  title: "Vững bước hành trình mới: Khai giảng năm học Giáo lý và Thăng cấp 2026–2027",
  category: "tin-xu-doan",
  date: "2026-09-06",
  author: "Ban Truyền thông",
  lead: "Dưới mái Thánh đường thân thương, Xứ đoàn đã có những phút giây thiêng liêng trong Thánh lễ Khai giảng năm học Giáo lý mới và Nghi thức Thăng cấp.",
  tags: ["Khai giảng", "Thăng cấp"],
  body: `
<p>Chiều Chúa nhật 06/09/2026, Xứ đoàn tổ chức chương trình Thăng cấp và Khai giảng năm học Giáo lý 2026–2027, với sự hiện diện của các em thiếu nhi, Huynh trưởng và đông đảo phụ huynh.</p>

<table>
  <tr><th>Giờ</th><th>Nội dung</th></tr>
  <tr><td>14:00</td><td>Tập trung, khởi động, tập hát</td></tr>
  <tr><td>14:45</td><td>Thánh hóa; đúc kết, định hướng năm học; trao thưởng</td></tr>
  <tr><td>15:30</td><td>Nghi thức Thăng cấp Xứ đoàn</td></tr>
  <tr><td>16:00</td><td>Thánh lễ Khai giảng</td></tr>
</table>

<p>Mỗi chiếc khăn mới được thắt lên vai là một bước trưởng thành, mang theo màu của trách nhiệm và lời đáp trả can đảm cho tiếng gọi dấn thân. Trang sách Giáo lý năm mới đã mở ra, với những bài học đức tin sâu hơn và những giờ sinh hoạt gắn kết hơn.</p>
<p>Cảm ơn những ánh mắt ngập tràn hy vọng và nụ cười rạng rỡ của các bạn. Dù hành trình sắp tới rực rỡ hay nhiều thử thách, mong chiếc khăn trên vai luôn là ngọn đuốc nhắc chúng mình về lý tưởng và tình yêu.</p>
`
}
];
