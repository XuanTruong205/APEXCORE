import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Mail, MapPin, PackageSearch, RotateCcw } from 'lucide-react';
import {
  ContentSection,
  FaqList,
  InfoPanel,
  PageHero,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Liên hệ hỗ trợ | APEXCORE',
  description: 'Liên hệ APEXCORE để được hỗ trợ về đơn hàng, giao hàng, đổi trả, thanh toán, sản phẩm và chọn cỡ.',
};

const channels = [
  { title: 'Hỗ trợ qua email', description: 'Dành cho câu hỏi về sản phẩm, tài khoản, thanh toán hoặc thông tin chung.', href: 'mailto:support@apexcore.com', label: 'support@apexcore.com', icon: Mail },
  { title: 'Hỗ trợ đơn hàng', description: 'Hãy mở đơn hàng trước để sẵn mã đơn và trạng thái hiện tại.', href: '/account/orders', label: 'Xem lịch sử đơn hàng', icon: PackageSearch },
  { title: 'Hỗ trợ đổi trả', description: 'Kiểm tra điều kiện và chuẩn bị thông tin cần thiết cho yêu cầu đổi trả.', href: '/returns', label: 'Xem hướng dẫn đổi trả', icon: RotateCcw },
  { title: 'Hỗ trợ giao hàng', description: 'Xem thời gian, theo dõi đơn và hướng dẫn khi giao hàng không thành công.', href: '/shipping', label: 'Xem hướng dẫn giao hàng', icon: MapPin },
];

export default function ContactPage() {
  return (
    <PublicPage>
      <PageHero
        title="Liên hệ hỗ trợ"
        description="Hãy cung cấp đúng thông tin để đội ngũ của chúng tôi xử lý câu hỏi của bạn hiệu quả."
        aside={
          <InfoPanel title="Thông tin cần cung cấp">
            <p>Với câu hỏi về đơn hàng, hãy ghi mã đơn, email tài khoản, sản phẩm liên quan và mô tả ngắn gọn.</p>
            <p className="mt-3">Tuyệt đối không gửi mật khẩu, mã dùng một lần hoặc toàn bộ thông tin thẻ thanh toán.</p>
          </InfoPanel>
        }
      />

      <ContentSection title="Chọn kênh hỗ trợ" description="Mỗi lựa chọn bên dưới đưa bạn trực tiếp đến đúng kênh hỗ trợ liên quan.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <article key={channel.title} className="rounded-card border border-border bg-surface p-6 sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-input bg-bg-soft">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-base font-black uppercase tracking-tight">{channel.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">{channel.description}</p>
                <Link href={channel.href} className="mt-5 inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline">
                  {channel.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </ContentSection>

      <ContentSection title="Trước khi liên hệ" className="border-y border-border bg-surface-subtle">
        <FaqList
          items={[
            { question: 'Tôi tìm mã đơn hàng ở đâu?', answer: 'Mở Tài khoản, sau đó chọn Lịch sử đơn hàng. Mã đơn cũng có trong thông báo xác nhận đơn hàng.' },
            { question: 'Bộ phận hỗ trợ có thể đổi đơn đã gửi đi không?', answer: 'Thường là không. Khi kiện hàng đã được bàn giao cho đơn vị vận chuyển, có thể không thể thay đổi sản phẩm hoặc địa chỉ.' },
            { question: 'Làm sao báo sản phẩm bị lỗi?', answer: 'Hãy giữ sản phẩm, bao bì và nhãn. Gửi mã đơn cùng ảnh rõ ràng và mô tả vấn đề.' },
            { question: 'Bộ phận hỗ trợ có thể hỏi mật khẩu của tôi không?', answer: 'Không. Hỗ trợ APEXCORE không cần mật khẩu, mã PIN, mã dùng một lần hoặc toàn bộ số thẻ thanh toán của bạn.' },
          ]}
        />
      </ContentSection>
    </PublicPage>
  );
}
