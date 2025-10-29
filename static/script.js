document.addEventListener('DOMContentLoaded', () => {
    // Lấy các phần tử DOM cần thiết
    const uploadForm = document.getElementById('upload-form');
    const imageInput = document.getElementById('image-input');
    const resultText = document.getElementById('result-text');
    const imagePreview = document.getElementById('image-preview');

    // Lắng nghe sự kiện submit của form
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Ngăn form gửi theo cách truyền thống

        const file = imageInput.files[0];
        if (!file) {
            resultText.textContent = 'Vui lòng chọn một ảnh!';
            return;
        }

        // --- Hiển thị ảnh preview ---
        imagePreview.innerHTML = ''; // Xóa ảnh cũ
        const reader = new FileReader();

        // Đọc file thành Data URL để hiển thị
        reader.onload = (event) => {
            const img = document.createElement('img');
            img.src = event.target.result;
            imagePreview.appendChild(img);
        };
        reader.readAsDataURL(file);

        // --- Chuẩn bị gửi request ---
        // Hiển thị trạng thái đang tải
        resultText.textContent = 'Đang phân tích... 🧠';
        resultText.classList.add('loading');

        // Tạo FormData để gửi file ảnh
        const formData = new FormData();
        formData.append('image', file);

        try {
            // Gửi request POST bất đồng bộ đến server Flask
            const response = await fetch('/predict', {
                method: 'POST',
                body: formData,
                // Server sẽ tự động đặt Content-Type: multipart/form-data
            });

            // Chuyển đổi phản hồi thành JSON
            const data = await response.json();
            resultText.classList.remove('loading');

            if (response.ok) {
                // Hiển thị kết quả thành công
                const confidence = data.confidence.toFixed(2);
                // Sửa lỗi cú pháp chuỗi template: sử dụng dấu nháy kép
                resultText.textContent = `Đây là: ${data.prediction.toUpperCase()} (Độ chính xác: ${confidence}%)`;
            } else {
                // Hiển thị lỗi từ server
                // Sửa lỗi cú pháp chuỗi template: sử dụng dấu nháy kép
                resultText.textContent = `Lỗi: ${data.error}`;
            }
        } catch (error) {
            // Xử lý lỗi kết nối hoặc lỗi trong quá trình fetch
            resultText.classList.remove('loading');
            resultText.textContent = 'Lỗi: Không thể kết nối đến server.';
            console.error('Lỗi Fetch hoặc Xử lý:', error);
        }
    });
});