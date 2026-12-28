# Wat Khmer Trigoda Temple V96

## Cập nhật kho hiện có

1. Giải nén gói ngoài một lần. Giữ nguyên temple.zip bên trong.
2. Kiểm tra kho có audio/thong-bao.txt, thư mục audio chứa tài liệu và wrangler.json gọi node build.mjs với thư mục public. Nếu không khớp, dừng để kiểm tra cấu hình.
3. Xem quy trình tạo giọng trong .github/workflows trước khi đưa lên GitHub. Nếu quy trình chạy khi thay temple.zip và đã đặt khóa Azure, có thể phát sinh phí. Tạm tắt quy trình tạo giọng nếu không muốn chạy. Bản thân build.mjs không gọi Azure.
4. Tải cùng lúc temple.zip và build.mjs vào thư mục gốc, đúng tên, trong cùng một lần commit. Giữ nguyên audio, thông báo, tao-giong.mjs, wrangler.json và .github. Không tải gói ngoài vào kho. README.md này chỉ để tham khảo.
5. Kiểm tra nhật ký bản dựng. Nếu lượt triển khai tự động được bật, commit có thể lập tức cập nhật website. Ưu tiên kiểm tra trên nhánh xem trước nếu kho đã cấu hình.
6. Nếu cần trở về phiên bản cũ, hoàn tác riêng commit cập nhật hai tệp. Giữ kho audio nguyên trạng.

## Kiểm tra

Dùng Node.js 22 trở lên và unzip. Từ thư mục gốc chứa audio, chạy lệnh sau để kiểm tra tại chỗ mà không thay thư mục public.

    node build.mjs --check --report

Danh sách chi tiết nằm ở audit-v96.json ngoài public. Không đưa tệp báo cáo này lên GitHub. Khi chạy node build.mjs, báo cáo tóm tắt nằm trong nhật ký. Kiểm tra riêng số lượng tệp thực tế trên kho. Bản dựng vẫn có thể thành công khi thiếu tài liệu. Nếu số lượng giảm bất thường, kiểm tra tệp trước khi phát hành.

Danh sách giọng có 1.558 tên Việt, 992 Khmer và 1.509 Anh sau khi loại trùng. MP3 Pāḷi thu riêng không nằm trong chỉ tiêu này. 13 PDF gồm 12 tài liệu và lịch 2027. Có thêm một liên kết sách bên ngoài. Ba video có tên video-vi.mp4, video-en.mp4 và video-km.mp4.

Bản dựng kiểm tra cấu trúc cơ bản, không xác nhận toàn bộ nội dung, phát âm hoặc khả năng phát trên mọi máy. MP3 không quá 500 byte hoặc không nhận diện được khung âm thanh, PDF và MP4 không đúng dấu hiệu định dạng sẽ không được sao chép vào public. Tệp gốc trong audio vẫn được giữ.

## Trước khi chia sẻ

- Trên iPhone và Android, mở Thêm → Cài đặt và tìm V96. Nếu đang dùng bản cũ, đóng và mở lại sau khi cập nhật.
- Thử ba ngôn ngữ, chữ lớn và chế độ tối. Trong Thêm, kiểm tra Chư Tăng, thư mời, ảnh, sách, video, lịch vào niên và hướng dẫn cài ứng dụng.
- Xác nhận lễ giỗ ngày 9–10 tháng 1 năm 2027 và mở ba bản thư mời.
- Mở PDF lịch, phát từng video, nghe thử giọng từng tiếng. Kiểm tra Đọc tiếp và Yêu thích trên cùng thiết bị và cùng địa chỉ trang.
- Sau lần mở có mạng, thử mở lại khi ngắt mạng. PDF và video cần mạng. Không xóa dữ liệu trình duyệt nếu muốn giữ các dấu trang.
