# Vocabulary App · IELTS BuBU

Ôn từ vựng Oxford 3000 B1, luyện phát âm và học cách chọn thì tiếng Anh.

## Chạy trên máy

Cần Python 3.10 trở lên.

```sh
python server.py
```

Mở [IELTS BuBU](http://127.0.0.1:8765/).

## Deploy trên Render

Trong Render, chọn **New → Blueprint** và kết nối repo này. Blueprint dùng gói **Free**. Sau khi deploy, mở URL của service và đăng nhập bằng tài khoản `bubu` với mật khẩu `BUBU_PASSWORD` trong mục **Environment**. [Tài liệu Render Blueprint](https://render.com/docs/infrastructure-as-code)

Bản web miễn phí lưu tiến độ tạm thời. Khi dịch vụ khởi động lại, ngủ hoặc deploy lại, lượt luyện và các thay đổi trên web có thể mất. [Giới hạn của Render Free](https://render.com/docs/free)
