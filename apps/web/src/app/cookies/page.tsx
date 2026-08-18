import type { Metadata } from 'next';
import { PolicyPage } from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Chính sách cookie | APEXCORE',
  description: 'Cách APEXCORE sử dụng cookie cần thiết, tùy chọn, phân tích và tiếp thị; cùng cách khách truy cập quản lý chúng.',
};

export default function CookiesPage() {
  return (
    <PolicyPage
      title="Chính sách cookie"
      description="Chính sách này giải thích cách dữ liệu lưu trong trình duyệt hỗ trợ bảo mật, mua sắm, tùy chọn và đo lường tự chọn."
      effectiveDate="17 August 2026"
      sections={[
        {
          id: 'meaning',
          title: 'Cookie là gì',
          paragraphs: ['Cookie là bản ghi văn bản nhỏ do trình duyệt lưu trữ. Công nghệ tương tự gồm bộ nhớ cục bộ, điểm ảnh theo dõi và mã định danh phần mềm. Chúng có thể ghi nhớ phiên làm việc, bảo vệ tài khoản, lưu giỏ hàng hoặc hỗ trợ đo lường hiệu quả dịch vụ.'],
        },
        {
          id: 'necessary',
          title: 'Dữ liệu lưu trữ thực sự cần thiết',
          paragraphs: ['Dữ liệu cần thiết hỗ trợ các chức năng cốt lõi và thông thường không thể tắt bằng tùy chọn đồng ý mà không làm dịch vụ hoạt động sai.'],
          items: [
            'Duy trì đăng nhập an toàn và các phiên đã xác thực.',
            'Bảo vệ biểu mẫu, thanh toán và tài khoản khỏi hành vi lạm dụng.',
            'Ghi nhớ giỏ hàng và tiến trình thanh toán cần thiết.',
            'Phân phối lưu lượng, khôi phục sau lỗi và giữ dịch vụ luôn khả dụng.',
            'Ghi nhớ lựa chọn riêng tư để không phải hỏi lại nhiều lần.',
          ],
        },
        {
          id: 'preferences',
          title: 'Dữ liệu lưu trữ tùy chọn',
          paragraphs: ['Dữ liệu tùy chọn ghi nhớ lựa chọn như ngôn ngữ, cài đặt hiển thị và hành vi trang đã chọn. Khi tắt, dịch vụ vẫn hoạt động nhưng có thể không ghi nhớ các lựa chọn này giữa các lần truy cập.'],
        },
        {
          id: 'analytics',
          title: 'Dữ liệu phân tích',
          paragraphs: ['Phân tích giúp chúng tôi hiểu hiệu năng trang, điều hướng, lỗi và việc sử dụng tính năng. Khi cần đồng ý, phân tích chỉ được kích hoạt sau lựa chọn của bạn. Chúng tôi chỉ thu thập lượng thông tin tối thiểu cần thiết và cấu hình nhà cung cấp để giảm nhận diện không cần thiết.'],
        },
        {
          id: 'marketing',
          title: 'Dữ liệu tiếp thị',
          paragraphs: ['Công nghệ tiếp thị có thể đo hiệu quả chiến dịch hoặc hỗ trợ quảng cáo phù hợp. Đây là lựa chọn tự nguyện và chỉ được dùng khi đã cấu hình, được pháp luật cho phép. APEXCORE không xem biểu mẫu nhận bản tin hoặc cookie tiếp thị là hoạt động nếu dịch vụ hỗ trợ chưa được kết nối thật sự.'],
        },
        {
          id: 'third-parties',
          title: 'Dịch vụ bên thứ ba',
          paragraphs: ['Nhà cung cấp thanh toán, nội dung đa phương tiện, phân tích, hỗ trợ hoặc quảng cáo có thể tự đặt dữ liệu lưu trữ khi tính năng của họ được dùng. Chính sách của họ điều chỉnh công nghệ đó. Chúng tôi rà soát nhà cung cấp và giới hạn tích hợp tự chọn trong phạm vi mục đích đã công bố.'],
        },
        {
          id: 'control',
          title: 'Cách quản lý dữ liệu lưu trữ',
          paragraphs: ['Khi có công cụ tùy chọn cookie, bạn có thể thay đổi các nhóm tự chọn bất cứ lúc nào. Bạn cũng có thể chặn hoặc xóa dữ liệu lưu trữ trong cài đặt trình duyệt. Việc chặn dữ liệu cần thiết có thể làm đăng nhập, lưu giỏ hàng, thanh toán hoặc chống gian lận không hoạt động.'],
          items: [
            'Xem cài đặt quyền riêng tư hoặc dữ liệu trang trong trình duyệt.',
            'Xóa dữ liệu trang hiện có của tên miền APEXCORE.',
            'Chặn dữ liệu bên thứ ba nếu trình duyệt hỗ trợ tùy chọn đó.',
            'Dùng công cụ tùy chọn của trang khi các nhóm tự chọn được cung cấp.',
          ],
        },
        {
          id: 'duration',
          title: 'Thời hạn lưu trữ',
          paragraphs: ['Dữ liệu phiên hết hạn khi phiên trình duyệt kết thúc. Dữ liệu liên tục được giữ trong thời hạn xác định hoặc đến khi bị xóa. Thời hạn được giới hạn theo mục đích, nhu cầu bảo mật, cấu hình nhà cung cấp và yêu cầu pháp luật.'],
        },
        {
          id: 'changes',
          title: 'Thay đổi và liên hệ',
          paragraphs: ['Chúng tôi cập nhật chính sách này khi cách lưu trữ hoặc nhà cung cấp thay đổi. Ngày hiệu lực cho biết phiên bản hiện hành. Câu hỏi về cookie hoặc quyền riêng tư có thể gửi tới support@apexcore.com.'],
        },
      ]}
    />
  );
}
