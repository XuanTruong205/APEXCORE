import type { Metadata } from 'next';
import { CircleOff, PackageCheck, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  CheckList,
  ContentSection,
  FaqList,
  FeatureGrid,
  InfoPanel,
  PageCta,
  PageHero,
  ProcessList,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Đổi trả | APEXCORE',
  description: 'Điều kiện đổi trả, các bước kiểm tra, hoàn tiền và hướng dẫn đổi sản phẩm cho đơn hàng APEXCORE.',
};

export default function ReturnsPage() {
  return (
    <PublicPage>
      <PageHero
        title="Đổi trả sản phẩm"
        description="Quy trình đổi trả rõ ràng cho những sản phẩm đủ điều kiện nhưng chưa phù hợp."
        actions={[
          { label: 'Xem đơn hàng của tôi', href: '/account/orders' },
          { label: 'Đọc điều khoản đổi trả', href: '/terms#returns', variant: 'secondary' },
        ]}
        aside={
          <InfoPanel title="Thời hạn đổi trả">
            <p>Gửi yêu cầu trong vòng 30 ngày dương lịch kể từ ngày giao hàng được ghi nhận.</p>
            <p className="mt-3">Cần có phê duyệt trước khi gửi lại bất kỳ sản phẩm nào.</p>
          </InfoPanel>
        }
      />

      <ContentSection title="Danh sách điều kiện" description="Sản phẩm cần qua kiểm tra trước khi được chấp thuận đổi hoặc hoàn tiền.">
        <CheckList
          items={[
            'Sản phẩm chưa được mang, giặt và không có vết bẩn hoặc mùi.',
            'Còn đầy đủ nhãn, phụ kiện và bao bì gốc.',
            'Có thể xác định mã đơn hàng và phê duyệt đổi trả.',
            'Sản phẩm không thuộc diện chốt bán hoặc bị loại trừ vì lý do vệ sinh.',
            'Sản phẩm chỉ được thử trong nhà trên bề mặt sạch.',
            'Yêu cầu báo lỗi có ảnh rõ ràng của sản phẩm và bao bì.',
          ]}
        />
      </ContentSection>

      <ContentSection title="Quy trình xử lý đổi trả" className="border-y border-border bg-surface-subtle">
        <ProcessList
          items={[
            { title: 'Mở đơn đã giao', description: 'Đăng nhập, mở Lịch sử đơn hàng và chọn đơn đã giao cần được hỗ trợ.' },
            { title: 'Gửi lý do', description: 'Mô tả chính xác vấn đề về cỡ, hư hỏng hoặc giao hàng và kèm thông tin hỗ trợ.' },
            { title: 'Chờ phê duyệt', description: 'Bộ phận hỗ trợ kiểm tra điều kiện và gửi hướng dẫn vận chuyển tiếp theo khi yêu cầu được duyệt.' },
            { title: 'Kiểm tra và giải quyết', description: 'Sản phẩm hoàn về được kiểm tra trước khi đổi hàng, đưa ra phương án xử lý hoặc hoàn tiền.' },
          ]}
        />
      </ContentSection>

      <ContentSection title="Kết quả sau kiểm tra">
        <FeatureGrid
          items={[
            { title: 'Đổi cỡ', description: 'Yêu cầu đổi được duyệt phụ thuộc vào tồn kho của cỡ và màu bạn yêu cầu.', icon: RotateCcw },
            { title: 'Xét duyệt hoàn tiền', description: 'Khoản hoàn hợp lệ được trả qua phương thức thanh toán ban đầu khi được hỗ trợ. Thời gian xử lý của ngân hàng có thể khác nhau.', icon: ShieldCheck },
            { title: 'Khiếu nại chất lượng', description: 'Lỗi sản xuất đã xác minh được xử lý riêng với hao mòn thông thường và hư hỏng do tai nạn.', icon: PackageCheck },
            { title: 'Sản phẩm không đủ điều kiện', description: 'Sản phẩm không đạt kiểm tra sẽ được ghi nhận và bộ phận hỗ trợ giải thích phương án có thể áp dụng.', icon: CircleOff },
          ]}
        />
      </ContentSection>

      <ContentSection title="Câu hỏi về đổi trả">
        <FaqList
          items={[
            { question: 'Tôi có thể đổi trả sau khi mang sản phẩm ngoài trời không?', answer: 'Thông thường là không. Sản phẩm phải còn trong tình trạng có thể bán lại, trừ khi yêu cầu liên quan đến lỗi sản xuất đã xác minh.' },
            { question: 'Phí vận chuyển ban đầu có được hoàn không?', answer: 'Phí giao hàng ban đầu thường không được hoàn trừ khi đơn hàng sai, hư hỏng trong vận chuyển hoặc pháp luật yêu cầu.' },
            { question: 'Tôi có thể gửi kiện hàng khi chưa được duyệt không?', answer: 'Không. Kiện hàng chưa được phép có thể không xác định được hoặc không được nhận. Hãy gửi yêu cầu và chờ hướng dẫn đổi trả trước.' },
            { question: 'Hoàn tiền mất bao lâu?', answer: 'APEXCORE ghi nhận hoàn tiền sau khi kiểm tra. Ngân hàng hoặc đơn vị thanh toán của bạn quyết định thời điểm tiền được ghi có cuối cùng.' },
          ]}
        />
      </ContentSection>

      <PageCta
        title="Bắt đầu từ lịch sử đơn hàng"
        description="Chọn đơn đã giao để yêu cầu đổi trả luôn gắn với đúng sản phẩm và thanh toán."
        action={{ label: 'Mở lịch sử đơn hàng', href: '/account/orders' }}
      />
    </PublicPage>
  );
}
