# Wat Khmer Trigoda Temple V73

## Giao diện gọn hơn

Chọn Khmer, Việt hoặc Anh cạnh ô tìm kiếm. App ghi nhớ lựa chọn trên thiết bị. Bản thư mời và ảnh chia sẻ vẫn có thể chọn ngôn ngữ riêng.

Trang chủ có bốn lối tắt đến thư viện, cúng dường, gọi chùa và chỉ đường. Trên điện thoại, chạm tên chùa để về trang chủ. Vào Kinh để chọn Tụng kinh hoặc Kinh Pháp Cú. Vào Thêm để điều chỉnh giao diện.

Bản này giữ dữ liệu kinh của V72. Đã kiểm tra hiển thị, chưa hiệu đính toàn văn bản dịch. Trước khi đăng, nên nhờ quý Sư duyệt thuật ngữ Khmer và Pāḷi, thử đọc trên điện thoại thật và kiểm tra các tệp bổ sung trong kho đang dùng.

## Kinh Pháp Cú

Mở Kinh Pháp Cú và nhập số kệ từ 1 đến 423, ví dụ 41 hoặc ៤១. Chọn khung Khmer và chạm vào kính lúp bên dưới kệ để xem bản dịch đậm nét. Dùng dấu cộng hoặc trừ rồi vuốt để đọc. Có thể đối chiếu với trang sách gốc ở cuối phẩm. Một số đoạn nguồn dịch chung nhiều kệ, nên số trên hình có thể là một khoảng.

Trong cửa sổ chia sẻ, chọn Khmer, Việt hoặc Anh rồi chọn lưu PNG. Gửi dạng tệp để hạn chế ứng dụng nhắn tin nén lại ảnh. Khi sao chép chữ ở khung Khmer, phần bản quét vẫn là ảnh. Không có bản dịch đánh máy thay thế cho bản quét.

Nguồn Pāḷi, bản Việt, bản Anh, bản quét tập 52, logo và thông tin chùa được giữ từ gói gốc. Phông Noto kèm giấy phép trong fonts/OFL.txt. Khi lần đầu mở bản quét cần có mạng.


## Cập nhật từ GitHub lên Cloudflare Workers

1. Lưu một bản dự phòng của kho đang sử dụng. Giải nén gói ngoài. Giữ nguyên temple.zip bên trong.
2. Chép đè các tệp cùng tên vào thư mục gốc của kho cũ, bao gồm .github/workflows/tao-giong.yml. Giữ lại các tệp khác trong audio, đặc biệt là MP3, sách PDF và video. Nếu đã sửa tin trên GitHub, hãy ghép nội dung trước khi thay audio/thong-bao.txt.
3. Dùng Node 24 và unzip. Lệnh triển khai là `npx wrangler deploy`. Cấu hình wrangler.json tự chạy `node build.mjs` để giải nén và ghép audio vào public. Không cần thêm lệnh giải nén cũ. Nếu đã có thư mục public tự tạo, sao lưu và đổi tên trước. Không sửa trực tiếp bản sinh ra trong public.
4. Để thử cục bộ, dùng `node build.mjs`, sau đó `python3 -m http.server 8080 --directory public` và mở http://localhost:8080. Để thử đóng gói mà không đăng, dùng `npx wrangler deploy --dry-run`.
5. Khi triển khai xong, mở trang có mạng, tải lại một lần rồi thử chuyển ngôn ngữ, đọc tin, nghe và mở sách.

## Bảng thông báo

Sửa audio/thong-bao.txt theo mẫu. Tin tự ẩn sau ngày hết hạn theo giờ Los Angeles. Để bỏ mọi tin, giữ tệp và chỉ để các dòng chú thích bắt đầu bằng #.

## Giọng đọc

- Kiểm tra miễn phí bằng `node tao-giong.mjs --check`. Lệnh này không gửi nội dung tới Azure.
- Giữ AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong GitHub Actions Secrets. Không đưa mã bí mật vào tệp. Nếu không đặt vùng, mã sử dụng southeastasia.
- Khi cập nhật temple.zip hoặc tao-giong.mjs trên main, quy trình tự chạy. Có khóa thì Azure có thể phát sinh phí. Mỗi lượt mặc định chọn tối đa 30.000 ký tự đầu vào còn thiếu. Mức này không tính lần thử lại, không phải hạn mức thanh toán. Không có khóa thì chỉ kiểm tra danh sách.
- Để chạy tiếp, mở Actions → Tao giong doc Azure → Run workflow trên main. Cần quyền ghi để lưu MP3 vào kho. Hãy kiểm tra hạn mức trước khi chạy. Chạy lại bản dựng Cloudflare nếu MP3 mới chưa hiện.
- Giọng máy tùy thuộc ngôn ngữ đã cài trên thiết bị. Bản tải về không kèm MP3 Azure. Tệp MP3 cũ không tự bị xóa.

## Tài liệu bổ sung

Các tên trong Tep-can-bo-sung.txt là đường dẫn được trang tham chiếu nhưng không có trong gói gốc. Chỉ bổ sung bản được phép phát hành. Chạy lại bản dựng sau khi thêm tệp. Mỗi tệp tài nguyên tối đa 25 MiB. Giữ nguyên các tệp trong audio khi cập nhật.
