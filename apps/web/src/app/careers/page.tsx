import type { Metadata } from 'next';
import Image from 'next/image';
import { HeartHandshake, ListChecks, Shield, UsersRound } from 'lucide-react';
import {
  ContentSection,
  FeatureGrid,
  InfoPanel,
  PageCta,
  PageHero,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Cơ hội nghề nghiệp tại APEXCORE',
  description: 'Tìm hiểu cơ hội làm việc tại APEXCORE trong thương mại, sản phẩm, vận hành, hỗ trợ và bán lẻ thể thao.',
};

export default function CareersPage() {
  return (
    <PublicPage>
      <PageHero
        title="Xây dựng thương mại đáng tin cậy cho vận động viên"
        description="Gia nhập đội ngũ tập trung vào sản phẩm hữu ích, vận hành vững vàng và niềm tin khách hàng."
        aside={
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-zinc-200">
            <Image
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=85"
              alt="Đội ngũ hợp tác tại không gian làm việc chung"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        }
      />

      <ContentSection title="Cách chúng tôi làm việc" description="Công nghệ bán lẻ tốt kết nối tư duy sản phẩm kỹ lưỡng với việc thực thi hằng ngày có kỷ luật.">
        <FeatureGrid
          items={[
            { title: 'Dữ liệu khách hàng', description: 'Chúng tôi dùng câu hỏi hỗ trợ, lý do đổi trả, đánh giá và dữ liệu đơn hàng để cải thiện sản phẩm.', icon: HeartHandshake },
            { title: 'Trách nhiệm rõ ràng', description: 'Mỗi quy trình cần người phụ trách, kết quả kỳ vọng và cách đáng tin cậy để phát hiện lỗi.', icon: ListChecks },
            { title: 'Làm việc liên chức năng', description: 'Thương mại, kỹ thuật, vận hành, nội dung và hỗ trợ cùng giải quyết vấn đề của khách hàng.', icon: UsersRound },
            { title: 'Tin cậy và an toàn', description: 'Bảo mật, riêng tư, khả năng tiếp cận và logic tài chính chính xác là một phần của mọi vai trò.', icon: Shield },
          ]}
        />
      </ContentSection>

      <ContentSection title="Vị trí đang tuyển" className="border-y border-border bg-surface-subtle">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h3 className="text-xl font-black uppercase tracking-tight">Hiện chưa có vị trí công khai</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground-secondary sm:text-base">
              Chúng tôi không đăng tin tuyển dụng giữ chỗ. Khi có vị trí mở, trang này sẽ nêu phạm vi công việc, địa điểm, hình thức làm việc và cách ứng tuyển.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <InfoPanel title="Cơ hội trong tương lai">
              <p>Bạn có thể gửi lời giới thiệu ngắn cùng sản phẩm công việc liên quan tới careers@apexcore.com. Đây không phải là đơn ứng tuyển cho vị trí hiện tại.</p>
            </InfoPanel>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Quy trình tuyển dụng công bằng">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-card border border-border p-6">
            <h3 className="font-black uppercase tracking-tight">Ứng viên sẽ nhận được gì</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">Mô tả vai trò rõ ràng, các vòng phỏng vấn, người ra quyết định và thông báo trước khi yêu cầu bài làm đáng kể.</p>
          </div>
          <div className="rounded-card border border-border p-6">
            <h3 className="font-black uppercase tracking-tight">Điều chúng tôi đánh giá</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">Khả năng phán đoán phù hợp, chất lượng thực thi, hợp tác và giải thích đánh đổi dựa trên bằng chứng.</p>
          </div>
        </div>
      </ContentSection>

      <PageCta
        title="Quan tâm đến cơ hội trong tương lai?"
        description="Hãy gửi ghi chú ngắn về công việc bạn muốn làm cùng các liên kết thể hiện cách bạn tiếp cận công việc."
        action={{ label: 'Gửi email cho bộ phận tuyển dụng', href: 'mailto:careers@apexcore.com' }}
      />
    </PublicPage>
  );
}
