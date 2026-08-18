import type { Metadata } from 'next';
import { Banknote, CreditCard, ReceiptText, ShieldCheck } from 'lucide-react';
import {
  CheckList,
  ContentSection,
  FaqList,
  FeatureGrid,
  InfoPanel,
  PageCta,
  PageHero,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Phương thức thanh toán | APEXCORE',
  description: 'Phương thức thanh toán, an toàn giao dịch, xác nhận đơn hàng và hướng dẫn hoàn tiền tại APEXCORE.',
};

export default function PaymentsPage() {
  return (
    <PublicPage>
      <PageHero
        title="Phương thức thanh toán"
        description="Chỉ các phương thức thanh toán khả dụng và đã xác minh mới được hiển thị khi thanh toán."
        actions={[{ label: 'Đi đến giỏ hàng', href: '/cart' }]}
        aside={
          <InfoPanel title="An toàn thanh toán">
            <p>Không chuyển tiền vào tài khoản cá nhân hoặc chia sẻ mật khẩu, mã PIN hay mã xác thực một lần với bộ phận hỗ trợ.</p>
          </InfoPanel>
        }
      />

      <ContentSection title="Các cách thanh toán" description="Phương thức khả dụng có thể phụ thuộc vào giá trị đơn hàng, điểm đến và trạng thái dịch vụ thanh toán.">
        <FeatureGrid
          items={[
            { title: 'Thanh toán khi nhận hàng', description: 'Thanh toán cho đơn vị vận chuyển khi kiện hàng đủ điều kiện đến nơi. Hãy chuẩn bị số tiền chính xác khi có thể và yêu cầu chứng từ thanh toán.', icon: Banknote },
            { title: 'Thanh toán bằng thẻ', description: 'Khi được bật, thẻ đủ điều kiện được xác thực qua nhà cung cấp thanh toán an toàn hiển thị khi thanh toán.', icon: CreditCard },
            { title: 'Cổng thanh toán nội địa', description: 'VNPay hoặc MoMo có thể xuất hiện khi cổng tương ứng đang hoạt động và hỗ trợ đơn hàng hiện tại.', icon: ShieldCheck },
            { title: 'Ghi nhận thanh toán', description: 'Thanh toán thành công được gắn với mã đơn và hiển thị trong Lịch sử đơn hàng sau khi nhà cung cấp xác nhận.', icon: ReceiptText },
          ]}
        />
      </ContentSection>

      <ContentSection title="Trước khi xác nhận thanh toán" className="border-y border-border bg-surface-subtle">
        <CheckList
          items={[
            'Kiểm tra tổng tiền cuối cùng, địa chỉ giao hàng và sản phẩm đã chọn.',
            'Chỉ hoàn tất thanh toán trong luồng thanh toán APEXCORE.',
            'Lưu lại mã đơn hàng và biên nhận của nhà cung cấp.',
            'Không thanh toán lặp lại khi xác nhận vẫn đang chờ xử lý.',
            'Dùng Lịch sử đơn hàng để xác minh thanh toán và trạng thái xử lý.',
            'Liên hệ hỗ trợ nếu nhà cung cấp đã trừ tiền nhưng đơn vẫn chưa thanh toán.',
          ]}
        />
      </ContentSection>

      <ContentSection title="Câu hỏi về thanh toán">
        <FaqList
          items={[
            { question: 'Vì sao một phương thức thanh toán không hiển thị?', answer: 'Phương thức có thể không khả dụng do điểm đến, giá trị đơn, bảo trì của nhà cung cấp hoặc cấu hình thanh toán hiện tại.' },
            { question: 'Tôi nên làm gì sau khi thanh toán thất bại?', answer: 'Kiểm tra xem chưa có khoản tiền nào được trừ, sau đó quay lại đơn hàng hoặc trang thanh toán. Không gửi thanh toán lặp lại liên tiếp.' },
            { question: 'Khi nào đơn thanh toán trực tuyến được xác nhận?', answer: 'Thanh toán trực tuyến chỉ được xác nhận khi nhà cung cấp gửi xác nhận hợp lệ gắn với đúng đơn hàng và số tiền.' },
            { question: 'Khoản hoàn tiền được trả như thế nào?', answer: 'Khoản hoàn được duyệt sử dụng phương thức thanh toán ban đầu khi được hỗ trợ. Thời gian xử lý của nhà cung cấp bắt đầu sau khi APEXCORE ghi nhận hoàn tiền.' },
          ]}
        />
      </ContentSection>

      <PageCta
        title="Khoản tiền bị trừ không khớp với đơn hàng?"
        description="Gửi cho bộ phận hỗ trợ mã đơn, số tiền bị trừ, thời điểm thanh toán và mã tham chiếu của nhà cung cấp. Không bao giờ gửi đầy đủ số thẻ."
        action={{ label: 'Báo sự cố thanh toán', href: '/contact' }}
      />
    </PublicPage>
  );
}
