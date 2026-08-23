import type { Metadata } from 'next';
import { Clock3, MapPin, PackageCheck, Truck } from 'lucide-react';
import {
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
  title: 'Vận chuyển và giao hàng | APEXCORE',
  description: 'Lựa chọn giao hàng, theo dõi đơn, thời gian vận chuyển và hỗ trợ kiện hàng cho đơn APEXCORE.',
};

export default function ShippingPage() {
  return (
    <PublicPage>
      <PageHero
        title="Vận chuyển và giao hàng"
        description="Lựa chọn giao hàng rõ ràng, thời gian thực tế và theo dõi đơn giản từ lúc thanh toán đến tận cửa nhà bạn."
        actions={[
          { label: 'Theo dõi đơn hàng', href: '/account/orders' },
          { label: 'Liên hệ hỗ trợ', href: '/contact', variant: 'secondary' },
        ]}
        aside={
          <InfoPanel title="Trước khi đặt hàng">
            <p>Dịch vụ khả dụng và phí vận chuyển cuối cùng được tính từ địa chỉ giao hàng của bạn khi thanh toán.</p>
            <p className="mt-3">Ngày làm việc không bao gồm ngày lễ và gián đoạn dịch vụ của đơn vị vận chuyển.</p>
          </InfoPanel>
        }
      />

      <ContentSection
        title="Chọn tốc độ giao hàng phù hợp"
        description="Các lựa chọn hiển thị khi thanh toán phụ thuộc vào địa chỉ, kích thước kiện hàng và vùng phục vụ hiện tại của đơn vị vận chuyển."
      >
        <FeatureGrid
          items={[
            {
              title: 'Giao hàng tiêu chuẩn',
              description: 'Lựa chọn phù hợp cho hầu hết đơn hàng. Thời gian giao dự kiến 2-4 ngày làm việc sau khi gửi hàng.',
              icon: Truck,
            },
            {
              title: 'Giao hàng hỏa tốc',
              description: 'Dịch vụ nhanh hơn cho khu vực đủ điều kiện. Thời gian giao dự kiến 1-2 ngày làm việc sau khi gửi hàng.',
              icon: Clock3,
            },
            {
              title: 'Phạm vi địa chỉ',
              description: 'Một số khu vực xa có thể cần thêm thời gian vận chuyển. Trang thanh toán sẽ hiển thị dịch vụ hiện có tại địa chỉ của bạn.',
              icon: MapPin,
            },
            {
              title: 'Kiểm tra kiện hàng',
              description: 'Kiểm tra bao bì bên ngoài khi đơn vị vận chuyển đến. Báo hư hỏng nhìn thấy được sớm nhất có thể kèm ảnh rõ ràng.',
              icon: PackageCheck,
            },
          ]}
        />
      </ContentSection>

      <ContentSection title="Từ thanh toán đến giao hàng" className="border-y border-border bg-surface-subtle">
        <ProcessList
          items={[
            { title: 'Đã xác nhận đơn', description: 'Chúng tôi kiểm tra tồn kho, phương thức thanh toán, chi tiết giao hàng và khuyến mãi áp dụng cho đơn.' },
            { title: 'Đóng gói gửi đi', description: 'Sản phẩm được kiểm tra, bảo vệ và bàn giao cho đơn vị vận chuyển kèm mã theo dõi.' },
            { title: 'Đang vận chuyển', description: 'Theo dõi tiến trình giao hàng trong lịch sử đơn hàng. Dữ liệu quét của đơn vị vận chuyển có thể cần thời gian để xuất hiện.' },
            { title: 'Đã giao', description: 'Xác nhận kiện hàng và sản phẩm khớp với đơn trước khi tháo nhãn hoặc sử dụng trang bị.' },
          ]}
        />
      </ContentSection>

      <ContentSection title="Câu hỏi về giao hàng">
        <FaqList
          items={[
            {
              question: 'Thời gian giao dự kiến bắt đầu từ khi nào?',
              answer: 'Thời gian dự kiến bắt đầu sau khi đơn được xác nhận và gửi đi. Thời gian xử lý tách biệt với thời gian vận chuyển.',
            },
            {
              question: 'Tôi có thể đổi địa chỉ sau khi đặt hàng không?',
              answer: 'Hãy liên hệ hỗ trợ ngay. Chỉ có thể thay đổi địa chỉ trước khi kiện hàng được bàn giao cho đơn vị vận chuyển.',
            },
            {
              question: 'Tại sao theo dõi đơn chưa cập nhật?',
              answer: 'Dữ liệu quét có thể mất vài giờ để xuất hiện. Hãy liên hệ hỗ trợ nếu không có cập nhật sau một ngày làm việc trọn vẹn.',
            },
            {
              question: 'Điều gì xảy ra nếu giao hàng không thành công?',
              answer: 'Đơn vị vận chuyển có thể giao lại hoặc hoàn kiện hàng. Hãy để điện thoại sẵn sàng và kiểm tra trạng thái đơn để nhận cập nhật.',
            },
          ]}
        />
      </ContentSection>

      <PageCta
        title="Cần hỗ trợ với kiện hàng?"
        description="Gửi mã đơn cùng mô tả ngắn để bộ phận hỗ trợ kiểm tra ngay."
        action={{ label: 'Liên hệ hỗ trợ', href: '/contact' }}
      />
    </PublicPage>
  );
}
