# Bé Vui Học Toán 🧮

Ứng dụng web dạy toán cho trẻ **lớp 1 và lớp 2** (chương trình GDPT 2018). Bé vừa học vừa chơi. Ứng dụng viết bằng HTML/CSS/JavaScript thuần, không cần cài đặt và chạy được khi không có mạng.

## Chạy ứng dụng

- Cách 1: mở trực tiếp file `index.html` (trang giới thiệu) hoặc `app.html` (ứng dụng) bằng trình duyệt (Chrome, Edge, Firefox, Safari).
- Cách 2: chạy một web server tĩnh trong thư mục này:
  ```bash
  python3 -m http.server 8000
  # mở http://localhost:8000
  ```
- Trang giới thiệu `index.html` có nút **Vào học** để mở ứng dụng `app.html`. Đường dẫn cũ dạng `/#/topic/...` tự chuyển sang ứng dụng.

## Tính năng

- **Hồ sơ cho từng bé**: dùng được cho nhiều bé trên cùng một máy. Tiến độ được lưu trong `localStorage` của trình duyệt.
- **57 chủ đề luyện tập**, mỗi lượt 10, 15 hoặc 20 câu (phụ huynh chọn), câu hỏi sinh ngẫu nhiên. **Mọi chủ đề đều có 3 mức** (Làm quen, Nâng cao, Thử thách). Bấm vào một chủ đề, bé tự chọn mức; mức gợi ý được đánh dấu ✨ theo kết quả các lượt trước.
  - Lớp 1, cơ bản: đếm số, so sánh, cộng trừ trong 10, cộng trừ không nhớ trong 100, chục và đơn vị, hình học, đo độ dài (cm), giờ và ngày.
  - Lớp 1, **nâng cao** (`js/generators-advanced.js`, mọi phép tính đều không nhớ đúng chương trình lớp 1):
    - *Điền số so sánh*: tìm số lớn nhất / bé nhất (`13 + ? < 17`, `15 - ? > 11`, `? - 4 < 5`, `? + ? < 9`, `5 + ? < 3 + 6`); đếm số điền được (`12 < ? < 17`); so sánh hai phép tính.
    - *Tìm số, điền dấu*: `? + 5 = 9`, `3 + ? - 2 = 6`, `7 + 2 = 4 + ?`, điền một hoặc hai dấu + / -, các ô trống điền cùng một số.
    - *Tính nhẩm nhiều số*: `3 + 4 - 2`, `40 + 30 - 20`, dãy 4 số.
    - *Quy luật dãy số*: dãy cách đều tăng / giảm, dãy hình lặp lại, dãy có khoảng cách tăng dần, số thứ k của dãy, dãy có bao nhiêu số.
    - *Thử thách về số*: số lớn nhất / bé nhất có một, hai chữ số; số tròn chục gần nhất; đọc và viết số; lập số từ 3 chữ số; đếm số trong khoảng; tổng các chữ số; sắp xếp.
    - *Đếm hình*: tam giác chung đỉnh, đoạn thẳng trên một đường, hình chữ nhật trong dải, hình vuông 2×2, hình chữ nhật có đường chéo.
    - *Toán đố*: thêm / bớt, nhiều hơn / ít hơn, tuổi, xếp hàng, cưa gỗ và trồng cây, đếm chân, tuần lễ, tìm số, bài toán ba bước.
  - **Mức 3 "Thử thách"** cho các chủ đề nâng cao lớp 1 (`js/generators-challenge.js`): chủ yếu dùng số có hai chữ số đến 100, phép tính 3–5 số, đếm hình lớn hơn, toán đố khó hơn.
  - **Chủ đề cơ bản cũng có Mức 3 và nhiều dạng mới** (`js/generators-levels.js`):
    - lớp 1: đếm thêm / đếm lùi 2, 5, 10; thanh chục và ô đơn vị; sắp xếp số; số tròn chục gần nhất; tách số; phép tính 3–4 số; số gồm 5 chục 14 đơn vị; vị trí trái / phải; tổng số cạnh; so sánh bút chì; đoạn thẳng AB + BC; giờ và ngày nhiều bước;
    - lớp 2: tách để tính qua 10, tìm số hạng / số bị trừ, phép tính 3 số có nhớ, số có ba chữ số (lập số, cộng trừ không nhớ, tròn trăm), nhân chia kết hợp cộng trừ, đổi `2 dm 5 cm`, cộng phút, lịch tháng, trả lại tiền, toán hai bước.
  - **Số chẵn, số lẻ**:
    - tìm số chẵn / lẻ lớn nhất, bé nhất điền vào ô trống (`13 + ? < 27`);
    - đếm số lẻ điền được (`67 < ? < 89`);
    - số chẵn lớn nhất có hai chữ số khác nhau, số lẻ liền sau 47;
    - từ 38 đến 57 có bao nhiêu số lẻ; lập số chẵn lớn nhất từ 3 chữ số; dãy các số lẻ.
  - Dạng "điền số so sánh" được giải bằng cách thử mọi số từ 0 đến 100, nên đáp án luôn đúng. Ứng dụng chỉ hỏi khi chính dấu so sánh quyết định đáp án.
  - Ôn tập tổng hợp lớp 1 và lớp 2: trộn mọi dạng bài.
- **Toán tư duy & luyện thi quốc tế** (`js/generators-contest.js`): 5 chủ đề cho mỗi lớp, chia theo 5 mảng của đề TIMO / HKIMO. Lớp 2 khó hơn lớp 1 một bậc.
  - *Tư duy logic*: xếp hạng (ai cao nhất), câu cá "ít nhất / không quá", xếp hàng, tuổi, tính ngược, thứ trong tuần sau n ngày, bốc bi chắc chắn, số khác loại.
  - *Số học*: hình thay số (🍎 + 🍎 = 8), cân thăng bằng, dãy số (đều, xen kẽ, khoảng cách tăng, gấp đôi), tính nhanh, hình chữ thập 1–5 (dạng đề Archimedes), thỏ ăn cà rốt / bắp cải.
  - *Lý thuyết số*: số chỉ viết bằng một số chữ số, đếm chữ số khi viết từ 1 đến n, tổng chữ số, xếp 4 chữ số để tổng lớn nhất, chẵn lẻ, ba số liên tiếp, chia có dư.
  - *Hình học*: ô vuông bị mất, ô xám / trắng, que diêm, đếm hình vuông / hình chữ nhật, bậc thang khối lập phương, kiến đi theo mũi tên, đoạn thẳng.
  - *Tổ hợp*: chọn áo quần, bắt tay / thi đấu vòng tròn, lập số, đường đi trên lưới, đổi tiền, chia bi, ô vuông kì diệu.
- **Phiếu nâng cao cuối tuần** (`js/generators-newton.js`): 11 chủ đề cho mỗi lớp theo các dạng bài trong phiếu nâng cao lớp 1 của các trường chất lượng cao (như Tiểu học I-sắc Niu-tơn). Câu hỏi là câu mới do máy tạo theo dạng bài, không chép đề của trường.
  - *Suy luận logic*: ai có gì (gợi ý "không…"), thứ tự về đích, sắp xếp to nhỏ, bảng hình không trùng hàng / cột, đoán tuổi từ điều kiện chữ số. Gợi ý được chọn bằng cách thử mọi cách sắp xếp, nên luôn chỉ có đúng một đáp án.
  - *Xếp hàng & quy luật*: số bạn đứng giữa, đếm cả hàng (ngồi kín ghế, đứng ngay trước, đứng chính giữa), cột đèn và cây xanh, dãy lặp lại, k ô liền nhau có tổng bằng S, chim nhảy tiến – lùi.
  - *Cân & đổi quà*: cân bắc cầu nhiều bước, hai chiếc cân (tổng – hiệu), đổi điểm 10 lấy hoa, cho bớt để bằng nhau, thay hình trên cân.
  - *Đếm hình & đếm cách*: hình vuông trong hình bậc thang, đoạn thẳng, chấm tròn xếp tam giác, số cạnh của đa giác, pha màu, chọn áo quần khác màu, lập số có chữ số 0, đếm số theo chữ số.
  - *Toán thực tế*: tuổi theo lớp học, tưới cây nhiều chậu nhất, thỏ ăn bắp cải / cà rốt, tháp số, hình thay số.
  - *Bước nhảy & khoảng cách*: đuổi bắt trên dãy ô, hai bạn đi ngược chiều trên cầu thang, tiến – lùi qua viên đá, thỏ và ếch thi nhảy, leo tầng, ếch nhảy rồi nghỉ, đồng hồ đánh chuông, hai đoàn tàu ngược chiều, trồng cây / cưa gỗ / cọc rào.
  - *Tìm số & tính ngược*: tìm □ (kể cả □ xuất hiện nhiều lần), cho – được rồi tìm số lúc đầu, lấy một nửa, ba bạn cho qua cho lại / rót nước giữa ba can, tổng – hiệu, biết tổng từng cặp.
  - *Số và chữ số*: số lớn nhất / bé nhất / chẵn / lẻ có tổng hoặc hiệu hai chữ số cho trước, lập số từ các chữ số, xoá một chữ số, số có tên gọi ("số lẻ bé nhất có hai chữ số"…), liền trước – liền sau bắc cầu, số lớn nhất / bé nhất điền vào chỗ chấm, dãy cách đều, đánh số trang và số nhà.
  - *Tính tuổi*: hiệu tuổi không đổi, tuổi trước đây / sau này, tổng tuổi sau vài năm, tổng tuổi của các con bằng tuổi bố mẹ.
  - *Tam giác số & sơ đồ Ven*: tam giác 3-3-3, hình vuông số 1–8, bảng có tổng hàng / cột / chéo bằng nhau, hình chữ thập, sơ đồ Ven 2 và 3 vòng. Ô được che bớt bằng cách thử mọi lời giải, nên ô hỏi luôn có đúng một đáp án.
  - *Giả sử & nói dối*: ai nói dối, giả sử đúng / sai (A, B, "Cả A và B"), bi nhiều màu có thứ tự, nhiều nhất khi các số khác nhau, đấu loại và bắt tay, đếm con trong gia đình.
- **Thi thử** (`js/exam.js`): mỗi lần là một đề mới do máy tạo theo dạng bài (không chép đề thật).
  - *Kiểu Kangaroo*: 24 câu trắc nghiệm A–E, 3 phần 3 / 4 / 5 điểm, 60 phút.
  - *Kiểu TIMO / HKIMO*: 25 câu, 5 mảng × 5 câu, 4 điểm mỗi câu, điền đáp án, 60 phút.
  - *Đề mini*: 10 câu, 15 phút.
  - Có đồng hồ đếm ngược, thanh chọn câu, nộp bài, điểm theo từng mảng và xem lại từng câu kèm đáp án. Góc phụ huynh có bảng kết quả thi thử.
- **Độ khó**:
  - Mặc định "Tự động": bé lên 1 mức khi 2 lượt liền đúng từ 80% trở lên, xuống 1 mức khi một lượt đúng dưới 40%.
  - Phụ huynh có thể cố định Mức 1, 2 hoặc 3 trong Góc phụ huynh.
  - Lớp 2: cộng trừ có nhớ trong 20 và trong 100, số đến 1000, nhân chia 2 và 5, đơn vị đo (kg, l, cm, dm, m, km), thời gian, tiền Việt Nam, toán có lời văn.
- **Phản hồi thân thiện**: trả lời sai được thử lại 1 lần, sai lần nữa thì hiện đáp án đúng. Có thể trả lời bằng bàn phím: phím số, Enter, Backspace; phím 1–4 để chọn đáp án.
- **3 trò chơi**: Bắn bóng bay (60 giây), Lật thẻ ghép cặp, Đua xe tính nhẩm. Mỗi trò đều ghi lại kỷ lục.
- **Phần thưởng**: sao (1–3 sao mỗi lượt), 13 huy hiệu, chuỗi ngày học liên tiếp, mục tiêu học mỗi ngày.
- **Góc phụ huynh**: phải giải một phép nhân mới vào được. Trang này cho xem:
  - xem theo từng lớp: số chủ đề đã học trên tổng số, số chủ đề đã tốt, điểm trung bình (thang 10);
  - nhận xét tự động: tiến bộ so với tuần trước, phần đã tốt, phần khá, phần còn yếu, phần lâu chưa ôn, gợi ý chủ đề nên học tiếp;
  - bản đồ chủ đề theo nhóm, mỗi chủ đề có trạng thái (Thành thạo / Tốt / Khá / Cần luyện / Mới làm quen / Chưa học) tính theo 5 lượt gần nhất, kèm mức hiện tại, xu hướng và ngày học cuối. Bấm vào chủ đề để xem biểu đồ điểm từng lượt và các câu bé làm sai (câu hỏi, bé trả lời, đáp án đúng);
  - biểu đồ tiến bộ 8 tuần, số phút học 7 ngày, kết quả thi thử, hoạt động gần đây;
  - cài đặt lớp, mục tiêu mỗi ngày, độ khó, số câu mỗi lượt; tải và nhập file sao lưu để chuyển tiến độ sang máy khác; xóa tiến độ, xóa hồ sơ.

## Cấu trúc

```
index.html          trang giới thiệu (homepage)
app.html            ứng dụng
css/style.css       giao diện
css/home.css        giao diện trang giới thiệu
js/home.js          trang giới thiệu: danh sách chủ đề, thử một câu
js/util.js          hàm tiện ích
js/storage.js       hồ sơ và tiến độ (localStorage)
js/router.js        điều hướng theo hash (#/home, #/practice/g1-add10, ...)
js/generators.js    sinh câu hỏi cho từng chủ đề
js/generators-advanced.js   dạng bài nâng cao lớp 1
js/generators-challenge.js  mức 3 thử thách, số chẵn / số lẻ
js/generators-levels.js     thêm dạng bài và mức 3 cho các chủ đề cơ bản lớp 1, lớp 2
js/generators-contest.js    toán tư duy, 5 mảng luyện thi quốc tế
js/generators-newton.js     phiếu nâng cao cuối tuần, 11 chủ đề
js/exam.js                  thi thử kiểu Kangaroo, TIMO / HKIMO, đề mini
js/topics.js        danh mục chủ đề và trò chơi
js/practice.js      màn luyện tập
js/rewards.js       sao, huy hiệu, pháo giấy, màn kết quả
js/games.js         3 trò chơi
js/parent.js        góc phụ huynh
js/app.js           chọn hồ sơ, trang chủ, huy hiệu; khởi động
tests/tests.html    kiểm thử bộ sinh câu hỏi
tests/e2e.html      kiểm thử luồng giao diện (chỉ chạy với ?run=1, sẽ XÓA dữ liệu đã lưu)
```

Muốn thêm chủ đề mới: viết một hàm `G.ten(level)` trong `js/generators.js` trả về `{ type: 'choice'|'input', prompt, visual?, answer, options?, unit? }`, rồi khai báo chủ đề đó trong `App.TOPICS` (`js/topics.js`).

## Kiểm thử

Mở `tests/tests.html` trong trình duyệt, hoặc chạy headless:

```bash
google-chrome --headless=new --allow-file-access-from-files --dump-dom "file://$PWD/tests/tests.html" | grep -A3 '<pre'
google-chrome --headless=new --allow-file-access-from-files --virtual-time-budget=700000 --dump-dom "file://$PWD/tests/e2e.html?run=1" | grep -A40 '<pre'
```

## Đưa lên mạng

Đây là trang tĩnh nên có thể đưa lên GitHub Pages, Netlify hoặc Vercel mà không cần cấu hình gì thêm.
