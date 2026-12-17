# Vocabulary App · IELTS BuBU

Ôn từ vựng Oxford 3000 B1, luyện phát âm và học cách chọn thì tiếng Anh. Bản web dành cho một người dùng và đồng bộ tiến độ giữa các thiết bị.

## Chạy trên máy

Cần Python 3.10 trở lên.

```sh
python server.py
```

Mở [IELTS BuBU](http://127.0.0.1:8765/).

## Deploy trên Render

Trong Render, chọn **New → Blueprint** và kết nối repo này. Blueprint dùng gói trả phí có ổ lưu tiến độ. Sau khi deploy, mở URL của service và đăng nhập bằng tài khoản `bubu` với mật khẩu `BUBU_PASSWORD` trong mục **Environment**. [Tài liệu Render Blueprint](https://render.com/docs/infrastructure-as-code)

Bản web khởi tạo tiến độ mới. Để chuyển dữ liệu cũ, chép riêng `study.json` và các tệp bộ từ cá nhân vào `/var/data` trước khi luyện. Giữ nguyên tên tệp và ID thẻ để nối với lịch sử cũ. Giữ một Gunicorn worker để các lượt ghi chung một khóa.
