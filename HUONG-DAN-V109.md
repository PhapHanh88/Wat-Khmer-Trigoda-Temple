# Wat Khmer Trigoda Temple · V109

## Dùng trên điện thoại sau khi cài đặt

1. Mở đường dẫn quản trị riêng do người cài đặt gửi. Dùng đúng email đã cấp quyền, nhập mã Cloudflare gửi tới hộp thư. Có thể thêm trang vào màn hình chính. Không dùng chung hộp thư hay mã.
2. Chọn ខ្មែរ, Tiếng Việt hoặc English. Nhấn **Viết bài**. Chọn Thông báo, Lịch lễ, Pháp thoại hoặc Sinh hoạt. Với Lịch lễ, nhập ngày lễ. Sự kiện sắp tới còn hiện phía trên lịch cũ.
3. Nhập tiêu đề và nội dung cho ít nhất một ngôn ngữ. Các bản dịch do người viết nhập. Nếu thiếu, app ưu tiên bản có sẵn theo thứ tự Khmer, Việt, Anh.
4. Mỗi bài có thể đính kèm 4 ảnh (tự nén, tối đa 850 KB mỗi ảnh), 1 PDF tối đa 1,5 MB và một liên kết HTTPS. Video mới dùng liên kết. Nếu máy không đọc được HEIC, chọn JPEG. Chỉ đăng ảnh đã được phép chia sẻ.
5. Để trống giờ đăng để đăng ngay. Có thể ghim, hẹn giờ và đặt thời điểm tự ẩn theo giờ Los Angeles. Tránh giờ đổi mùa bị lặp. Nhấn **Lưu nháp** hoặc **Xem trước → Đăng bài**. Mở lại app công khai để kiểm tra. Khi đang mở, tin mới có thể chậm khoảng 2 phút.
6. Hai người có quyền ngang nhau với bài V109. Có thể sửa, ẩn, chuyển vào thùng rác và khôi phục thành nháp. Xóa vĩnh viễn sẽ mất tệp kèm theo. Nếu báo xung đột, sao chép phần vừa soạn rồi mở lại bản mới. Trang quản lý hiển thị người sửa gần nhất. Lưu nháp bài đang đăng sẽ ẩn bài đó. Đăng xuất sau khi dùng máy chung.
7. Chọn **Làm mới → Lượt mở trong 7 ngày** để xem hôm nay và 6 ngày trước theo giờ Los Angeles. Số liệu quốc gia và nguồn được cộng riêng. Một người tải lại nhiều lần có thể được đếm nhiều lần. Không dùng để xác định ai đang xem hay đang ở địa chỉ nào.

## Chia sẻ để biết nguồn

Thêm `?ref=facebook` vào cuối địa chỉ công khai khi đăng trên Facebook. Với mã QR dùng `?ref=qr`. Các giá trị khác gồm zalo, telegram, google và youtube. Nếu đường dẫn đã có dấu hỏi, dùng &ref=... trước dấu #. Không thêm email hoặc tên người vào link. Nhãn cho biết đường dẫn đã dùng, có thể bị chuyển tiếp hoặc thay đổi. Khi thiếu nhãn, app thử nhận biết chế độ cài trên điện thoại hoặc trang giới thiệu. Một số ứng dụng che nguồn. VPN có thể làm sai quốc gia.

App gửi một lần khi trang được tải và hiển thị. Mất mạng, trình chặn, robot, gửi lặp và giới hạn dịch vụ đều ảnh hưởng số liệu. Mở lại từ nền không nhất thiết được đếm. D1 giữ tổng theo ngày, không tự xóa sau 7 ngày. Bộ đếm không lưu IP, GPS, đường dẫn giới thiệu đầy đủ hoặc tên khách. Cloudflare xử lý kết nối theo cấu hình riêng. Nên thông báo cách thống kê cho người dùng. Không có dữ liệu hồi tố hoặc thông báo đẩy.

## Cài lần đầu cho người phụ trách kỹ thuật

Bản Full là mã nguồn đầy đủ từ nhánh main tại 530058034917e9a814f99278cccede1b21f2525c và phần V109. README.md là tài liệu cũ. Bản Update chỉ chép đè vào đúng kho V108. Không giải nén temple.zip trong kho. Giữ nguyên audio, tranh.zip, thien.zip và .github. Không đưa hai gói ZIP bàn giao lên web công khai. Chưa có tài khoản thật, dữ liệu D1 hay bí mật trong gói.

Dùng máy có Node.js 24, npm, unzip và terminal ở thư mục chứa build.mjs. Sao lưu kho và cấu hình Worker đang chạy trước. Các lệnh sau dùng Wrangler 4, cần đăng nhập tài khoản Cloudflare của chùa. Dùng một D1 cho cả hai Worker. Nếu đã tạo D1 thì dùng lại UUID. Đừng dùng tên Worker đang phục vụ app khác. Thử tên Worker công khai riêng trước khi thay bản chính.

~~~sh
node build.mjs --report
npx wrangler@4 login
npx wrangler@4 d1 create temple-news
node v109/configure.mjs THAY_BANG_UUID_D1
npx wrangler@4 d1 execute temple-news --remote --file=v109/schema.sql
npx wrangler@4 deploy --config v109/wrangler.admin.json
~~~

Thay THAY_BANG_UUID_D1 bằng database_id vừa nhận. Lệnh configure ghi liên kết DB vào cả hai cấu hình. Nếu bỏ qua bước này, bài đăng và thống kê không hoạt động. Worker quản trị trả 403 khi thiếu cấu hình.

1. Trong Cloudflare Workers & Pages, chọn temple-admin, Settings, Domains & Routes. Bật Cloudflare Access cho địa chỉ workers.dev của quản trị. Trong Zero Trust, bật One-time PIN. Kiểm tra ứng dụng Access bao phủ toàn bộ tên miền quản trị. Chỉ giữ chính sách Allow theo Emails cho đúng hai địa chỉ của Sư Phụ và Pháp Hạnh. Bỏ các chính sách cho phép toàn tổ chức hoặc Bypass. Giữ preview URLs tắt. Không bật Access cho trang Phật tử.
2. Lấy AUD (Application Audience) từ ứng dụng Access đó. TEAM là phần đứng trước .cloudflareaccess.com của tên miền nhóm. EDITORS gồm hai địa chỉ email cách nhau bằng dấu phẩy. Nhập từng giá trị khi dòng lệnh hỏi. Không ghi vào GitHub.

~~~sh
npx wrangler@4 secret put TEAM --config v109/wrangler.admin.json
npx wrangler@4 secret put AUD --config v109/wrangler.admin.json
npx wrangler@4 secret put EDITORS --config v109/wrangler.admin.json
~~~

3. Thử đăng nhập bằng hai hộp thư, thử chặn hộp thư thứ ba. Lưu một bài nháp. Kiểm tra name trong wrangler.json (mặc định temple từ V108) và đúng tài khoản đích trước khi chạy lệnh sau.

~~~sh
npx wrangler@4 deploy
~~~

4. Nếu dùng GitHub tự triển khai, lưu cả hai cấu hình đã gắn D1 vào nguồn triển khai tương ứng. Giữ các bí mật trong Cloudflare. Chỉ đăng trang tĩnh hoặc dùng GitHub Pages sẽ thiếu API. Cập nhật app cũ khi có lời nhắc. Thử bài công khai, xem trên điện thoại khác, ẩn lại và kiểm tra thống kê. Chỉ chia sẻ link quản trị riêng cho hai người.
5. Gói miễn phí có hạn mức. Theo dõi Workers và D1, đặc biệt khi lưu ảnh. Không tự nâng lên gói có phí. Khi cần, ưu tiên liên kết và giảm ảnh. Định kỳ sao lưu cả bài và ảnh sau khi đăng bằng lệnh dưới đây, lưu riêng ngoài kho công khai. ZIP ban đầu không chứa các bài tạo sau này.

~~~sh
npx wrangler@4 d1 export temple-news --remote --output=../temple-news-backup.sql
~~~

## Kiểm tra trước bàn giao

Giữ nội dung V108. Quản trị chỉ điều khiển tin mới. Bản dựng kiểm tra 13 PDF, 3 MP4, phần đầu 535 ảnh. Có 3 tệp MP3 Khmer gốc 0 byte, xem audit-v109.json sau khi build. Chưa thay giọng. Không chạy workflow Azure chỉ để cài V109. Đã thử cục bộ bằng trình duyệt và SQLite giả lập D1. Cần kiểm tra lại Access, email, D1 và mạng thật sau triển khai. Có thể quay lại mã V108 đã sao lưu và giữ D1 để không mất bài.
