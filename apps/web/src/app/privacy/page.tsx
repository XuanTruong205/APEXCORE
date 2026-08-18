import type { Metadata } from 'next';
import { PolicyPage } from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Chính sách riêng tư | APEXCORE',
  description: 'Cách APEXCORE thu thập, sử dụng, chia sẻ, bảo vệ và lưu giữ thông tin cá nhân trong hoạt động mua sắm và hỗ trợ khách hàng.',
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Chính sách riêng tư"
      description="Chính sách này giải thích thông tin cá nhân APEXCORE xử lý và các lựa chọn của bạn."
      effectiveDate="17 August 2026"
      sections={[
        {
          id: 'controller',
          title: 'Đơn vị chịu trách nhiệm',
          paragraphs: ['APEXCORE Commerce chịu trách nhiệm về thông tin cá nhân được xử lý qua trang web, tài khoản khách hàng, đơn hàng, đổi trả và hỗ trợ. Câu hỏi hoặc yêu cầu riêng tư có thể gửi tới support@apexcore.com.'],
        },
        {
          id: 'information',
          title: 'Thông tin chúng tôi thu thập',
          paragraphs: ['Chúng tôi thu thập thông tin bạn cung cấp, thông tin phát sinh khi bạn sử dụng dịch vụ và thông tin giới hạn nhận từ nhà cung cấp dịch vụ tham gia vào giao dịch.'],
          items: [
            'Thông tin nhận dạng và liên hệ như họ tên, email, số điện thoại và địa chỉ giao hàng.',
            'Thông tin tài khoản, tùy chọn, địa chỉ đã lưu, sản phẩm yêu thích và bản ghi xác thực.',
            'Lịch sử đơn hàng, sản phẩm, giao hàng, đổi trả, hoàn tiền và hỗ trợ khách hàng.',
            'Trạng thái thanh toán và mã tham chiếu của nhà cung cấp. APEXCORE không cần toàn bộ số thẻ của bạn.',
            'Thiết bị, trình duyệt, địa chỉ IP, sự kiện bảo mật và thông tin sử dụng trang.',
            'Đánh giá, xếp hạng, ảnh và tin nhắn bạn chọn gửi.',
          ],
        },
        {
          id: 'purposes',
          title: 'Cách chúng tôi sử dụng thông tin',
          items: [
            'Tạo và bảo vệ tài khoản của bạn.',
            'Tính thanh toán, xử lý đơn hàng, giữ tồn kho và sắp xếp giao hàng.',
            'Xác nhận thanh toán, ngăn gian lận và đối soát giao dịch.',
            'Xử lý đổi trả, hoàn tiền, sự cố sản phẩm và hỗ trợ khách hàng.',
            'Vận hành, chẩn đoán, bảo mật và cải thiện trang web cùng dịch vụ.',
            'Chỉ gửi tin nhắn dịch vụ và tiếp thị khi được cho phép, được lựa chọn.',
            'Thực hiện nghĩa vụ kế toán, thuế, pháp lý và quản lý.',
          ],
        },
        {
          id: 'basis',
          title: 'Cơ sở pháp lý và sự đồng ý',
          paragraphs: ['Tùy hoạt động và pháp luật áp dụng, chúng tôi xử lý thông tin để thực hiện hợp đồng, tuân thủ nghĩa vụ pháp lý, bảo vệ lợi ích hợp pháp như an ninh và cải thiện dịch vụ, hoặc theo sự đồng ý. Bạn có thể rút lại sự đồng ý với hoạt động xử lý tự chọn mà không ảnh hưởng đến việc sử dụng hợp pháp trước đó.'],
        },
        {
          id: 'sharing',
          title: 'Khi thông tin được chia sẻ',
          paragraphs: ['Chúng tôi chỉ chia sẻ thông tin cần thiết hợp lý cho một dịch vụ xác định. Nhà cung cấp phải sử dụng thông tin theo nghĩa vụ hợp đồng và bảo mật phù hợp.'],
          items: [
            'Nhà cung cấp thanh toán để xác thực, quyết toán, kiểm tra gian lận và hoàn tiền.',
            'Đối tác giao hàng để xử lý đơn, theo dõi và hỗ trợ giao nhận.',
            'Nhà cung cấp lưu trữ, cơ sở dữ liệu, giám sát, email, phân tích và hỗ trợ khách hàng.',
            'Cố vấn chuyên môn, đơn vị bảo hiểm, kiểm toán và cơ quan có thẩm quyền khi pháp luật yêu cầu.',
            'Tổ chức kế nhiệm trong quá trình sáp nhập, huy động vốn hoặc bán hợp pháp.',
          ],
        },
        {
          id: 'retention',
          title: 'Lưu giữ thông tin',
          paragraphs: ['Chúng tôi chỉ lưu thông tin trong thời gian cần thiết cho mục đích đã nêu, lưu trữ theo luật, phòng chống gian lận, xử lý tranh chấp và bảo mật. Thời hạn lưu giữ khác nhau theo loại dữ liệu. Thông tin được xóa hoặc ẩn danh khi không còn cần thiết, trừ khi có yêu cầu lưu giữ theo pháp luật.'],
        },
        {
          id: 'security',
          title: 'Bảo mật',
          paragraphs: ['Chúng tôi sử dụng biện pháp kỹ thuật và tổ chức để bảo vệ thông tin cá nhân, gồm kiểm soát truy cập, truyền dữ liệu an toàn, giám sát, sao lưu và hạn chế quyền quản trị. Không hệ thống nào hoàn toàn không có rủi ro. Hãy liên hệ hỗ trợ ngay nếu bạn cho rằng tài khoản hoặc thông tin của mình đã bị xâm phạm.'],
        },
        {
          id: 'rights',
          title: 'Lựa chọn và quyền của bạn',
          paragraphs: ['Theo pháp luật áp dụng và sau khi xác minh, bạn có thể yêu cầu truy cập, chỉnh sửa, xóa, hạn chế, phản đối, chuyển dữ liệu hoặc rút lại sự đồng ý. Một số thông tin phải được lưu để phục vụ giao dịch hoàn tất, nghĩa vụ pháp lý, bảo mật hoặc tranh chấp.'],
          items: [
            'Cập nhật thông tin hồ sơ và địa chỉ trong tài khoản khi có thể.',
            'Từ chối tiếp thị mà không ảnh hưởng tin nhắn về đơn hàng và bảo mật.',
            'Quản lý cookie tự chọn qua công cụ có sẵn hoặc cài đặt trình duyệt.',
            'Liên hệ hỗ trợ để gửi yêu cầu riêng tư hoặc khiếu nại đã xác minh.',
          ],
        },
        {
          id: 'international',
          title: 'Xử lý quốc tế',
          paragraphs: ['Một số nhà cung cấp có thể xử lý thông tin ngoài quốc gia của bạn. Khi cần thiết, chúng tôi sử dụng biện pháp bảo vệ được công nhận và đánh giá bảo mật, nghĩa vụ pháp lý của nhà cung cấp trước khi chuyển thông tin cá nhân.'],
        },
        {
          id: 'children',
          title: 'Trẻ em',
          paragraphs: ['APEXCORE không hướng đến trẻ em chưa đủ khả năng đồng ý hoặc giao kết hợp đồng hợp pháp theo luật áp dụng. Phụ huynh hoặc người giám hộ nên quản lý việc mua hàng cho trẻ. Hãy liên hệ nếu bạn cho rằng trẻ đã cung cấp thông tin cá nhân mà không được phép phù hợp.'],
        },
        {
          id: 'updates',
          title: 'Cập nhật chính sách và liên hệ',
          paragraphs: ['Chúng tôi có thể cập nhật chính sách này để phản ánh thay đổi về pháp luật, nhà cung cấp hoặc tính năng dịch vụ. Ngày hiệu lực thể hiện phiên bản hiện tại. Thay đổi đáng kể sẽ được thông báo khi cần. Câu hỏi và yêu cầu về riêng tư có thể gửi tới support@apexcore.com.'],
        },
      ]}
    />
  );
}
