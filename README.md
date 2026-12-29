# Wat Khmer Trigoda Temple V108

## Bản nâng cấp V108 từ mã nguồn V107

Đây là gói cập nhật cho kho hiện có. Không kèm kho giọng đọc, PDF, video, thông báo thật hoặc cấu hình triển khai. Không thay thế toàn bộ kho bằng gói này.

- Học → Chắp tay, lạy và thắp nhang. Hướng dẫn bằng ba thứ tiếng, tách phần giải thích dân gian vào mục có thể mở rộng. Các ý nghĩa theo số cây được giữ từ bản cũ, chưa xác nhận là nghi thức riêng của chùa. Nên nhờ Sư Phụ duyệt trước khi phổ biến.
- Tìm được “cắm bao nhiêu cây nhang”, “lư hương”, “lễ lạy” và “incense sticks”. Thêm 8 ảnh nhang vào bộ nhớ ngoại tuyến.
- Sửa lỗi chuyển ảnh quá nhanh, hủy chuyển động khi đóng, hỗ trợ giảm chuyển động và điều khiển bằng bàn phím. Cho phép thử ngoại tuyến trên địa chỉ 127.0.0.1.
- Bản dựng đối chiếu mã sự kiện và ngày bắt đầu, kết thúc giữa ba lịch. Lịch có 10 sự kiện mỗi ngôn ngữ. Lễ giỗ 9–10/1/2027 kết thúc lúc bắt đầu ngày 11/1 theo cách ghi ngày kết thúc trong tệp ICS. Việc đối chiếu này không xác nhận lịch tổ chức thực tế.

### Xem thử khi chưa có thư mục audio

Dùng Node.js 22 trở lên và unzip. Chạy trong thư mục đã giải nén gói ngoài.

    node build.mjs --preview
    python3 -m http.server 8000 --bind 127.0.0.1 --directory preview

Mở http://127.0.0.1:8000/ trên máy đó. Chế độ này ghi vào preview, giữ nguyên public và không tạo thông báo giả. Thiếu kho audio thì nhật ký sẽ báo thiếu các tài liệu tương ứng.

### Kiểm tra trên kho đầy đủ

    node build.mjs --check --strict --report

Tùy chọn --strict báo lỗi nếu thiếu bất kỳ giọng nào trong danh sách, PDF hay video yêu cầu, hoặc phát hiện tệp sai định dạng. Lệnh mặc định vẫn cho phép thiếu một phần tài liệu như trước. Không dùng --preview khi triển khai.

## Cập nhật kho hiện có

1. Giải nén gói ngoài một lần. Giữ nguyên ba tệp temple.zip, tranh.zip và thien.zip bên trong.
2. Kiểm tra kho có audio/thong-bao.txt, thư mục audio chứa tài liệu và wrangler.json gọi node build.mjs với thư mục public. Nếu không khớp, dừng để kiểm tra cấu hình.
3. Xem quy trình tạo giọng trong .github/workflows trước khi đưa lên GitHub. Nếu quy trình chạy khi thay temple.zip và đã đặt khóa Azure, có thể phát sinh phí. Tạm tắt quy trình tạo giọng nếu không muốn chạy. Bản thân build.mjs không gọi Azure.
4. Tải cùng lúc bốn tệp temple.zip, tranh.zip, thien.zip và build.mjs vào thư mục gốc, đúng tên, trong cùng một lần commit. Giữ nguyên audio, thông báo, tao-giong.mjs, wrangler.json và .github. Không tải gói ngoài vào kho. README.md này chỉ để tham khảo.
5. Kiểm tra nhật ký bản dựng. Nếu lượt triển khai tự động được bật, commit có thể lập tức cập nhật website. Ưu tiên kiểm tra trên nhánh xem trước nếu kho đã cấu hình.
6. Nếu cần trở về phiên bản cũ, hoàn tác riêng commit cập nhật bốn tệp. Giữ kho audio nguyên trạng.

## Thay đổi V104

- Thêm hướng dẫn Thiền, Kinh, Học. Chạm vào hình chắp tay hoặc lạy để phóng lớn.
- Vuốt ngang hoặc nhấn hai mũi tên để chọn chuông cuối buổi. Chạm hình chuông để nghe lại.

- Mở Thiền, chạm Thời lượng để chọn giờ, phút, giây trong khoảng 1 phút đến 3 giờ rồi nhấn Xong. App lưu lựa chọn khi bắt đầu thiền trên thiết bị này.
- Âm nền gồm nhạc thiền không lời, mưa, sóng biển, gió rừng và chim hót. Nghe thử tối đa 12 giây và chỉnh âm lượng riêng cho âm nền.
- Mở Chuông báo để chọn tiếng đầu và cuối buổi, số lần cuối buổi và khoảng nhắc. Mỗi khi đổi tiếng chuông, ứng dụng phát một tiếng mẫu. Để ngồi yên hoàn toàn, tắt lời hướng dẫn, chọn Không âm nền, tắt chuông đầu buổi, nhắc mỗi và chuông cuối buổi.
- Giữ ứng dụng ở phía trước và màn hình sáng để tránh gián đoạn. Nên thử một buổi ngắn trên điện thoại trước khi chia sẻ.
- Năm âm nền mới nằm trong thien.zip, tách khỏi thư mục audio cũ của chùa. Sau khi cập nhật, mở app có mạng để lưu âm nền.

## Giữ từ V101

- Học → 12 con giáp Khmer. Có đường dẫn trong Thêm và tìm kiếm. Chạm ảnh để đọc, vuốt ngang hoặc dùng nút Trước và Tiếp.
- Mười hai tranh minh họa phong cách 3D cùng lời kể bằng tiếng Khmer, tiếng Việt và tiếng Anh. Không có bản thu âm mới.
- Tư liệu tham khảo gồm bài “12 con giáp qua tranh tường Khmer Nam Bộ” trên Znews ngày 25/01/2021, giới thiệu sách Tranh tường Khmer Nam Bộ của Huỳnh Thanh Bình. https://znews.vn/12-con-giap-qua-tranh-tuong-khmer-nam-bo-post1176262.html
- Đã tách ảnh ra tranh.zip. Không đổi tên hay giải nén ba tệp ZIP bên trong khi tải lên kho. Giữ nguyên thư mục audio hiện có. Gói này không kèm thư mục audio của chùa.
- Khi tăng cỡ chữ trên màn hình hẹp, có thể cuộn ngang riêng phần lịch. Hàng thứ và ngày cuộn cùng nhau.

## Giữ từ V100

- Mục Cúng dường hiển thị tên tài khoản Zelle theo thông tin chùa xác nhận. Kiểm tra hai nút chép số và chép tên bằng cách dán vào ghi chú.

## Giữ từ V99

- Nút Thiền dùng hình hoa sen hồng của ứng dụng.

- Điện thoại và máy tính bảng có thanh Trang chủ → Lịch → Thiền → Kinh → Học → Thêm. Vẫn có thể vào Học và từ điển từ Thêm. Trên màn hình rộng, Học vẫn ở thanh trên.
- Thiền mở trực tiếp đồng hồ. Bổ sung 1 và 3 phút. Đóng đồng hồ để trở lại trang vừa xem.

## Kiểm tra

Dùng Node.js 22 trở lên và unzip. Từ thư mục gốc chứa audio, chạy lệnh sau để kiểm tra tại chỗ mà không thay thư mục public.

    node build.mjs --check --report

Danh sách chi tiết nằm ở audit-v108.json ngoài public. Không đưa tệp báo cáo này lên GitHub. Khi chạy node build.mjs, báo cáo tóm tắt nằm trong nhật ký. Kiểm tra riêng số lượng tệp thực tế trên kho. Bản dựng vẫn có thể thành công khi thiếu tài liệu. Nếu số lượng giảm bất thường, kiểm tra tệp trước khi phát hành.

Danh sách giọng có 1.558 tên Việt, 992 Khmer và 1.509 Anh sau khi loại trùng. MP3 Pāḷi thu riêng không nằm trong chỉ tiêu này. 13 PDF gồm 12 tài liệu và lịch 2027. Có thêm một liên kết sách bên ngoài. Ba video có tên video-vi.mp4, video-en.mp4 và video-km.mp4.

Bản dựng kiểm tra cấu trúc cơ bản, không xác nhận toàn bộ nội dung, phát âm hoặc khả năng phát trên mọi máy. MP3 không quá 500 byte hoặc không nhận diện được khung âm thanh, PDF và MP4 không đúng dấu hiệu định dạng sẽ không được sao chép vào public. Tệp gốc trong audio vẫn được giữ.

## Trước khi chia sẻ

- Trên iPhone và Android, mở Thêm → Cài đặt và tìm V108. Nếu đang dùng bản cũ, đóng và mở lại sau khi cập nhật.
- Thử ba ngôn ngữ, chữ lớn và chế độ tối. Trong Thêm, kiểm tra Chư Tăng, thư mời, ảnh, sách, video, lịch vào niên và hướng dẫn cài ứng dụng.
- Xác nhận lễ giỗ ngày 9–10 tháng 1 năm 2027 và mở ba bản thư mời.
- Mở PDF lịch, phát từng video, nghe thử giọng từng tiếng. Kiểm tra Đọc tiếp và Yêu thích trên cùng thiết bị và cùng địa chỉ trang.
- Sau lần mở có mạng, thử mở lại khi ngắt mạng. PDF và video cần mạng. Không xóa dữ liệu trình duyệt nếu muốn giữ các dấu trang.
