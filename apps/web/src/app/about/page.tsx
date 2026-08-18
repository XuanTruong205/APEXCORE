import type { Metadata } from 'next';
import Image from 'next/image';
import { Gauge, SearchCheck, ShieldCheck, UsersRound } from 'lucide-react';
import {
  ContentSection,
  FeatureGrid,
  PageCta,
  PageHero,
  ProcessList,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Về APEXCORE',
  description: 'Tìm hiểu cách APEXCORE lựa chọn giày, trang phục và dụng cụ hiệu năng cao cho người tập luyện mỗi ngày và vận động viên thi đấu.',
};

export default function AboutPage() {
  return (
    <PublicPage>
      <PageHero
        title="Lấy vận động viên làm trung tâm"
        description="APEXCORE kết hợp trang bị hiệu năng cao, hướng dẫn thiết thực và trải nghiệm mua sắm đáng tin cậy trong một cửa hàng tập trung."
        actions={[{ label: 'Khám phá sản phẩm', href: '/products' }]}
        aside={
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-zinc-200">
            <Image
              src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=1200&q=85"
              alt="Người chạy bộ tập luyện trên đường chạy ngoài trời"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        }
      />

      <ContentSection
        title="Hiệu năng không cần phỏng đoán"
        description="Chúng tôi giúp việc chọn sản phẩm, thanh toán, giao hàng và hậu mãi luôn rõ ràng ngay từ lần truy cập đầu tiên."
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <p className="text-xl font-bold leading-snug tracking-tight lg:col-span-5 sm:text-2xl">
            Trang bị phù hợp cần hỗ trợ cho nỗ lực bạn đã bỏ vào quá trình tập luyện.
          </p>
          <div className="space-y-4 text-sm leading-7 text-foreground-secondary lg:col-span-6 lg:col-start-7 sm:text-base">
            <p>APEXCORE dành cho người chạy bộ, cầu thủ, người tập gym và mọi người năng động cần thông tin sản phẩm hữu ích cùng dịch vụ đáng tin cậy.</p>
            <p>Chúng tôi tập trung vào hàng chính hãng, hướng dẫn chọn cỡ dễ hiểu, tồn kho minh bạch và quy trình vận hành giúp theo dõi được mọi đơn hàng.</p>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Nguyên tắc định hướng lựa chọn" className="border-y border-border bg-surface-subtle">
        <FeatureGrid
          items={[
            { title: 'Bối cảnh vận động', description: 'Gợi ý bắt đầu từ môn thể thao, mặt sân, cường độ tập, độ vừa vặn và mục đích sử dụng.', icon: UsersRound },
            { title: 'Thông tin rõ ràng', description: 'Chi tiết cần diễn giải cấu tạo, độ vừa vặn, bảo quản và giới hạn bằng ngôn ngữ khách hàng dễ hiểu.', icon: SearchCheck },
            { title: 'Vận hành kiểm soát', description: 'Đơn hàng, tồn kho, thanh toán, đổi trả và hỗ trợ luôn được liên kết, có thể kiểm tra.', icon: Gauge },
            { title: 'Tin cậy mặc định', description: 'Bảo mật, riêng tư, hàng chính hãng và tổng tiền chính xác là yêu cầu nền tảng của sản phẩm.', icon: ShieldCheck },
          ]}
        />
      </ContentSection>

      <ContentSection title="Cách sản phẩm được chọn bán">
        <ProcessList
          items={[
            { title: 'Xác định tình huống sử dụng', description: 'Chúng tôi xác định môn thể thao, nhu cầu vận động viên, mặt sân, thời tiết và bối cảnh tập luyện mà sản phẩm phục vụ.' },
            { title: 'Đánh giá cấu tạo', description: 'Chất liệu, kết cấu, độ bền, lưu ý về độ vừa vặn và hướng dẫn của nhà sản xuất được xem xét cùng nhau.' },
            { title: 'Chuẩn bị thông tin hữu ích', description: 'Trang sản phẩm chuyển thông tin kỹ thuật thành hướng dẫn về cỡ, bảo quản và hiệu năng.' },
            { title: 'Lắng nghe sau mua', description: 'Đổi trả, câu hỏi hỗ trợ và đánh giá đã xác thực cho biết thông tin hoặc lựa chọn nào cần cải thiện.' },
          ]}
        />
      </ContentSection>

      <PageCta
        title="Tìm trang bị cho buổi tập tiếp theo"
        description="Duyệt theo môn thể thao, so sánh các cỡ còn hàng và xem chi tiết trước khi thêm vào giỏ."
        action={{ label: 'Xem danh mục sản phẩm', href: '/products' }}
      />
    </PublicPage>
  );
}
