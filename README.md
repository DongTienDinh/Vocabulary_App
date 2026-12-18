# Vocabulary App · IELTS BuBU

Ôn từ vựng Oxford 3000 B1, luyện phát âm và học cách chọn thì tiếng Anh.

## Chạy trên máy

Cần Python 3.10 trở lên.

```sh
python server.py
```

Mở [IELTS BuBU](http://127.0.0.1:8765/).

## Deploy trên Vercel + Neon

Import repo này vào **Vercel Hobby**, chọn nhánh `main` và kết nối **Neon Free** qua Marketplace. Đặt `DATABASE_URL` từ Neon và `BUBU_PASSWORD` (ít nhất 16 ký tự) trong **Environment Variables → Production**. Redeploy sau khi thêm biến môi trường. Đăng nhập app bằng tài khoản `bubu`. [Flask trên Vercel](https://vercel.com/docs/frameworks/backend/flask) · [Neon](https://vercel.com/marketplace/neon)

Bộ từ trong `data/` cập nhật theo mỗi lần push. Tiến độ và các thay đổi trên web lưu trong Neon. Để chuyển dữ liệu cũ vào cơ sở dữ liệu mới, chạy `python migrate_study.py "<thư-mục-data>"` với `DATABASE_URL` đặt riêng trong môi trường.

## Deploy trên Render

Trong Render, chọn **New → Blueprint** và kết nối repo này. Blueprint dùng gói **Free**. Sau khi deploy, mở URL của service và đăng nhập bằng tài khoản `bubu` với mật khẩu `BUBU_PASSWORD` trong mục **Environment**. [Tài liệu Render Blueprint](https://render.com/docs/infrastructure-as-code)

Bản web miễn phí lưu tiến độ tạm thời. Khi dịch vụ khởi động lại, ngủ hoặc deploy lại, lượt luyện và các thay đổi trên web có thể mất. [Giới hạn của Render Free](https://render.com/docs/free)

## Deploy trên PythonAnywhere

Dùng gói **Beginner** và chọn **Web → Add a new web app → Manual configuration**. Clone repo vào thư mục home, cài Flask 3.1 trở lên vào virtualenv và chọn virtualenv đó trong tab Web. Trong tệp WSGI, thêm đường dẫn repo vào `sys.path` rồi nhập `from pythonanywhere_wsgi import application`. Bật **Force HTTPS**. [Hướng dẫn Flask](https://help.pythonanywhere.com/pages/Flask/)

Lưu mật khẩu riêng của tài khoản app `bubu` (ít nhất 16 ký tự) ở `~/.vocabulary-bubu/password` với quyền đọc và ghi chỉ cho chủ tài khoản. Tiến độ nằm trong `~/.vocabulary-bubu/study.json`. Gia hạn app trong tab Web mỗi tháng. [Giới hạn gói Beginner](https://help.pythonanywhere.com/pages/FreeAccountsFeatures/)
