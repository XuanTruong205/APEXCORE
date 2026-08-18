import type { Metadata } from 'next';
import { PolicyPage } from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Điều khoản dịch vụ và bán hàng | APEXCORE',
  description: 'Điều khoản điều chỉnh việc truy cập APEXCORE, tài khoản khách hàng, đơn hàng, giao hàng, đổi trả, thanh toán và sử dụng trang.',
};

export default function TermsPage() {
  return (
    <PolicyPage
      title="Điều khoản dịch vụ và bán hàng"
      description="Các điều khoản này giải thích quy tắc áp dụng khi bạn truy cập APEXCORE, tạo tài khoản hoặc đặt hàng."
      effectiveDate="17 August 2026"
      sections={[
        {
          id: 'scope',
          title: 'Phạm vi và chấp nhận',
          paragraphs: [
            'Điều khoản này áp dụng cho trang web APEXCORE, tài khoản khách hàng, việc mua sản phẩm và dịch vụ hỗ trợ liên quan. Khi dùng dịch vụ hoặc đặt hàng, bạn đồng ý với điều khoản này và các chính sách được liên kết.',
            'Nếu không đồng ý, bạn không nên dùng dịch vụ hoặc gửi đơn hàng. Quyền người tiêu dùng bắt buộc theo pháp luật áp dụng vẫn được bảo đảm và không bị giảm bởi điều khoản này.',
          ],
        },
        {
          id: 'accounts',
          title: 'Tài khoản khách hàng',
          paragraphs: ['Bạn phải cung cấp thông tin chính xác, giữ bí mật thông tin đăng nhập và thông báo hỗ trợ ngay nếu nghi ngờ truy cập trái phép. Bạn chịu trách nhiệm với hoạt động thực hiện qua tài khoản trong phạm vi pháp luật cho phép.'],
          items: [
            'Dùng địa chỉ email hợp lệ và thông tin liên hệ chính xác.',
            'Không chia sẻ mật khẩu hoặc mã xác minh dùng một lần.',
            'Không tạo tài khoản để lạm dụng khuyến mãi hoặc né tránh hạn chế.',
            'Cập nhật thông tin giao hàng và thanh toán trước khi đặt đơn.',
          ],
        },
        {
          id: 'products',
          title: 'Thông tin và tính khả dụng của sản phẩm',
          paragraphs: [
            'Chúng tôi nỗ lực trình bày chính xác mô tả, hình ảnh, màu sắc, lưu ý về độ vừa vặn, giá và tồn kho. Màn hình thiết bị, cập nhật từ nhà cung cấp và ảnh chụp có thể tạo khác biệt nhỏ. Sản phẩm chỉ được đảm bảo còn hàng khi đơn được xác nhận.',
            'Chúng tôi có thể sửa lỗi rõ ràng trước khi xử lý đơn. Nếu việc sửa lỗi ảnh hưởng đáng kể đến đơn của bạn, chúng tôi sẽ giải thích thay đổi và đưa ra lựa chọn theo quy định pháp luật.',
          ],
        },
        {
          id: 'orders',
          title: 'Đơn hàng và hình thành hợp đồng',
          paragraphs: [
            'Gửi yêu cầu thanh toán là đề nghị mua hàng. Biên nhận tự động chỉ xác nhận chúng tôi đã nhận yêu cầu, không phải đã chấp nhận. Việc chấp nhận xảy ra khi chúng tôi xác nhận xử lý hoặc gửi đơn đi.',
            'Chúng tôi có thể từ chối hoặc hủy đơn vì hết hàng, xác minh thất bại, lỗi thanh toán, nghi ngờ gian lận, lạm dụng khuyến mãi, hạn chế giao hàng hoặc lỗi rõ ràng về sản phẩm/giá. Khoản tiền đã thu của đơn bị hủy được xử lý qua phương thức thanh toán phù hợp.',
          ],
        },
        {
          id: 'payments',
          title: 'Giá và thanh toán',
          paragraphs: [
            'Tổng tiền cuối cùng gồm tạm tính sản phẩm, giảm giá hợp lệ, phí giao hàng áp dụng và thuế hiển thị trước khi xác nhận. Bạn cho phép nhà cung cấp thanh toán được chọn xử lý số tiền hiển thị cho đơn hàng.',
            'Khả dụng của thanh toán có thể khác nhau. Không chuyển tiền vào tài khoản cá nhân hoặc tiết lộ mật khẩu, mã PIN, mã dùng một lần hay toàn bộ số thẻ cho bất kỳ ai tự nhận đại diện APEXCORE.',
          ],
        },
        {
          id: 'delivery',
          title: 'Giao hàng',
          paragraphs: [
            'Thời gian giao dự kiến được cung cấp thiện chí và có thể thay đổi do xác minh địa chỉ, ngày lễ, thời tiết, năng lực đơn vị vận chuyển hoặc sự kiện ngoài tầm kiểm soát hợp lý. Bạn phải cung cấp địa chỉ đầy đủ và người nhận có thể liên lạc được.',
            'Rủi ro và quyền sở hữu chuyển giao theo pháp luật áp dụng. Hãy kiểm tra kiện hàng khi nhận và báo ngay sản phẩm thiếu, sai hoặc hư hỏng thấy rõ kèm mã đơn và bằng chứng.',
          ],
        },
        {
          id: 'returns',
          title: 'Đổi trả và hoàn tiền',
          paragraphs: [
            'Yêu cầu đổi trả đủ điều kiện nên được gửi trong vòng 30 ngày dương lịch từ khi giao hàng được ghi nhận. Sản phẩm thông thường phải chưa mang, chưa giặt và hoàn lại cùng nhãn, phụ kiện, bao bì gốc. Hàng chốt bán, sản phẩm tùy chỉnh và hàng nhạy cảm về vệ sinh có thể bị loại trừ khi hợp pháp và được công bố rõ.',
            'Yêu cầu đổi trả cần được phê duyệt trước khi gửi hàng. Sản phẩm hoàn về được kiểm tra trước khi đổi hoặc hoàn tiền. Thời gian hoàn tiền sau phê duyệt phụ thuộc vào phương thức thanh toán ban đầu và quá trình xử lý của nhà cung cấp.',
          ],
        },
        {
          id: 'site-use',
          title: 'Sử dụng trang được chấp nhận',
          paragraphs: ['Bạn có thể sử dụng APEXCORE cho mục đích mua sắm cá nhân hoặc doanh nghiệp hợp pháp. Bạn không được can thiệp vận hành dịch vụ, truy cập dữ liệu khi chưa được phép, gửi mã độc, thu thập dữ liệu gây hại hoặc dùng phương thức tự động để lạm dụng tồn kho, khuyến mãi, đánh giá hay thanh toán.'],
        },
        {
          id: 'reviews',
          title: 'Đánh giá và nội dung khách hàng',
          paragraphs: ['Nội dung bạn gửi phải chính xác, liên quan, hợp pháp và do bạn sở hữu. Bạn cho phép APEXCORE hiển thị và kiểm duyệt đánh giá, hình ảnh đã gửi để vận hành và quảng bá dịch vụ. Chúng tôi có thể gỡ nội dung gian lận, lạm dụng, không an toàn, trái pháp luật hoặc không liên quan trải nghiệm sản phẩm.'],
        },
        {
          id: 'intellectual-property',
          title: 'Sở hữu trí tuệ',
          paragraphs: ['Dịch vụ APEXCORE, yếu tố thương hiệu, nội dung gốc, phần mềm và bố cục được bảo vệ theo luật sở hữu trí tuệ áp dụng. Tên sản phẩm, logo và tài sản của bên thứ ba vẫn thuộc chủ sở hữu tương ứng. Không có giấy phép nào được cấp ngoài quyền giới hạn sử dụng dịch vụ theo điều khoản này.'],
        },
        {
          id: 'liability',
          title: 'Miễn trừ và trách nhiệm',
          paragraphs: [
            'Sản phẩm phải được dùng đúng mục đích và theo hướng dẫn của nhà sản xuất. Thông tin sản phẩm không thay thế tư vấn y tế, tập luyện hoặc an toàn chuyên môn.',
            'Trong phạm vi pháp luật cho phép, APEXCORE không chịu trách nhiệm với tổn thất gián tiếp hoặc hệ quả không thể dự đoán hợp lý. Không điều khoản nào loại trừ trách nhiệm hoặc quyền khắc phục của người tiêu dùng mà pháp luật không cho phép loại trừ.',
          ],
        },
        {
          id: 'law',
          title: 'Luật áp dụng và tranh chấp',
          paragraphs: ['Điều khoản này được điều chỉnh bởi pháp luật Việt Nam, không làm hạn chế quyền bắt buộc áp dụng tại nơi cư trú của bạn. Hãy liên hệ hỗ trợ trước để chúng tôi cố gắng giải quyết khiếu nại nhanh chóng. Tranh chấp chưa giải quyết có thể được đưa đến cơ quan hoặc tòa án có thẩm quyền theo luật áp dụng.'],
        },
        {
          id: 'changes',
          title: 'Thay đổi và liên hệ',
          paragraphs: ['Chúng tôi có thể cập nhật điều khoản khi dịch vụ, pháp luật hoặc mô hình vận hành thay đổi. Ngày hiệu lực cho biết phiên bản hiện hành. Thay đổi đáng kể sẽ được thông báo khi cần. Câu hỏi có thể gửi tới support@apexcore.com.'],
        },
      ]}
    />
  );
}
