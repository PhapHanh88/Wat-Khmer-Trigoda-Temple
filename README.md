# Wat Khmer Trigoda Temple V79

## Nghe thử trên điện thoại

Mở Học → Nghe thử giọng đọc. Chọn từng tiếng. Máy cần có giọng phù hợp hoặc có MP3 tương ứng trong kho của chùa. Đổi tiếng ở đầu trang để nghe bản dịch. Vào Kinh → Kinh Pháp Cú → Phẩm 3 để thử kệ 33–43. Phần tiếng Việt có thể chứa tên riêng và thuật ngữ Pāḷi nên cần nghe lại từng bài trước khi duyệt.

## Phạm vi

- Bản thử giữ nguyên văn bản kinh. Đã kiểm tra mã chọn giọng và thứ tự kệ. Chưa thẩm định phát âm của máy hoặc thu âm người đọc.
- Giọng Việt, Anh và Khmer dùng MP3 nếu có, sau đó thử giọng cùng ngôn ngữ trên thiết bị. Thiếu giọng phù hợp sẽ dừng. Tên riêng và địa chỉ trong một số thông báo có thể có ngôn ngữ riêng.
- Đã bỏ 617 mục của phần kinh và bài học khỏi danh sách tạo giọng Khmer cũ, thêm 3 câu thử. Không xóa MP3 cũ. Không tự chuyển Pāḷi thành giọng Khmer. Bản quét dịch Khmer chưa có văn bản cần thu âm riêng. Trong 29 bài tụng chỉ namaskar_kh có trường dịch Khmer dạng chữ. Một số đoạn cũng thiếu bản dịch Việt hoặc Anh.
- Đường dẫn Pariyatti mở trang nghe bên ngoài. Chọn PALI để nghe riêng phần Pāḷi. Đây là nguồn tham khảo, chưa được chùa duyệt. Không kèm MP3 của nguồn này.

## Bổ sung bản đọc đã được chùa duyệt và cho phép sử dụng

Đặt MP3 trong audio, dùng tên dưới đây và tạo lại bản triển khai. Chỉ thêm bản đọc đã nghe đối chiếu. Ứng dụng dựa vào tên tệp, chưa có khả năng tự xác minh cách phát âm.

- pi-dhp-001.mp3 đến pi-dhp-423.mp3 cho Pāḷi, km-dhp-001.mp3 đến km-dhp-423.mp3 cho bản dịch Khmer. Mỗi tệp đúng một kệ. Nút phát cạnh số kệ xuất hiện khi có tệp Pāḷi tương ứng. Nghe cả phẩm cần đủ tệp liên tiếp từ kệ đầu.
- pi-sutta-mon.mp3 cho bài tụng Pāḷi thứ Hai, km-sutta-mon.mp3 cho bản dịch Khmer khi thiếu văn bản. Thay mon bằng id của bài trong SUTTAS_DB.
- pi-lesson-1-1.mp3 cho ví dụ 1 của bài 1, cũng là mẫu nghe thử Pāḷi. Tăng số bài và ví dụ từ 1 theo PALI_LESSONS.
- Kiểm tra giọng trên máy thật ở âm lượng thấp trước khi phát ở chùa. Kiểm tra âm dài, âm ngắn, phụ âm đôi, phụ âm bật hơi và ngắt câu với người thông thạo Pāḷi.

## Cập nhật từ bản V76

Giải nén gói ngoài. Nếu kho đang chạy bản V76 đầy đủ, chỉ cần thay temple.zip và build.mjs cùng tên ở thư mục gốc. Giữ audio và thông báo hiện tại. Không chép đè audio/thong-bao.txt nếu kho đã cập nhật tin. Trên Cloudflare giữ Build command trống, Deploy command là npx wrangler deploy, thư mục gốc là /. GitHub Actions có thể tự tạo giọng phát sinh phí nếu đã cài khóa Azure. Kiểm tra ngân sách trước khi thay temple.zip.

## Giọng đọc

- Kiểm tra miễn phí bằng `node tao-giong.mjs --check`. Lệnh này không gửi nội dung tới Azure.
- Giữ AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong GitHub Actions Secrets. Không đưa mã bí mật vào tệp. Nếu không đặt vùng, mã sử dụng southeastasia.
- Khi cập nhật temple.zip hoặc tao-giong.mjs trên main, quy trình tự chạy. Có khóa thì Azure có thể phát sinh phí. Mỗi lượt mặc định chọn tối đa 30.000 ký tự đầu vào còn thiếu. Mức này không tính lần thử lại, không phải hạn mức thanh toán. Không có khóa thì chỉ kiểm tra danh sách.
- Để chạy tiếp, mở Actions → Tao giong doc Azure → Run workflow trên main. Cần quyền ghi để lưu MP3 vào kho. Hãy kiểm tra hạn mức trước khi chạy. Chạy lại bản dựng Cloudflare nếu MP3 mới chưa hiện.
- Giọng máy tùy thuộc ngôn ngữ đã cài trên thiết bị. Bản tải về không kèm MP3 Azure. Tệp MP3 cũ không tự bị xóa.

## Tài liệu bổ sung

Các tên trong Tep-can-bo-sung.txt là đường dẫn được trang tham chiếu nhưng không có trong gói gốc. Chỉ bổ sung bản được phép phát hành. Chạy lại bản dựng sau khi thêm tệp. Mỗi tệp tài nguyên tối đa 25 MiB. Giữ nguyên các tệp trong audio khi cập nhật.
