import type { Metadata } from 'next';
import Image from 'next/image';
import { Box, Leaf, Recycle, Scale } from 'lucide-react';
import {
  CheckList,
  ContentSection,
  FeatureGrid,
  InfoPanel,
  PageCta,
  PageHero,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Bền vững và công nghệ sản phẩm | APEXCORE',
  description: 'Cách APEXCORE tiếp cận độ bền sản phẩm, thông tin chất liệu, bao bì, bảo quản và đo lường tính bền vững.',
};

export default function SustainabilityPage() {
  return (
    <PublicPage>
      <PageHero
        title="Độ bền là một phần của hiệu năng"
        description="Chúng tôi ưu tiên thông tin sản phẩm hữu ích, thời gian sử dụng lâu hơn, bao bì có trách nhiệm và các cam kết có cơ sở."
        aside={
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-zinc-200">
            <Image
              src="https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=1200&q=85"
              alt="Con đường trong rừng tượng trưng cho lựa chọn cẩn trọng về chất liệu và môi trường"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        }
      />

      <ContentSection title="Cách tiếp cận vận hành" description="Thông tin bền vững cần cụ thể, có thể so sánh và trung thực về những điều chưa đo lường được.">
        <FeatureGrid
          items={[
            { title: 'Minh bạch chất liệu', description: 'Trang sản phẩm cần nêu thông tin chất liệu có ý nghĩa do thương hiệu cung cấp và xác minh.', icon: Leaf },
            { title: 'Kéo dài thời gian sử dụng', description: 'Hướng dẫn chọn cỡ, bảo quản và chọn sản phẩm phù hợp giúp giảm việc thay mới quá sớm.', icon: Scale },
            { title: 'Bao bì vừa đủ', description: 'Quyết định về bao bì cần bảo vệ đơn hàng đồng thời tránh lớp đóng gói không cần thiết và kiện quá lớn.', icon: Box },
            { title: 'Con đường thu hồi', description: 'Chúng tôi chỉ công bố lựa chọn sửa chữa, thu hồi hoặc tái chế khi có quy trình vận hành thực tế.', icon: Recycle },
          ]}
        />
      </ContentSection>

      <ContentSection title="Những cam kết chúng tôi không đưa ra" className="border-y border-border bg-surface-subtle">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <InfoPanel title="Tiêu chuẩn minh bạch">
              <p>Các nhãn chung chung như xanh, sạch hoặc thân thiện với hành tinh cần có bằng chứng. Khi dữ liệu chưa đầy đủ, chúng tôi sẽ nói rõ.</p>
            </InfoPanel>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <CheckList
              items={[
                'Không tự tạo tỷ lệ tác động hoặc so sánh sản phẩm không có cơ sở.',
                'Không dùng cam kết trung hòa carbon khi chưa có phạm vi và phương pháp được tài liệu hóa.',
                'Không tuyên bố thành phần tái chế khi không có tỷ lệ nguồn và phạm vi sản phẩm.',
                'Không hứa hẹn tái chế khi chưa có quy trình thu gom và xử lý.',
                'Không cam kết độ bền mà bỏ qua hao mòn thông thường, môn thể thao và điều kiện bảo quản.',
                'Công bố đính chính khi thông tin nhà cung cấp thay đổi.',
              ]}
            />
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Những gì chúng tôi sẽ xây dựng tiếp">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-card border border-border p-6">
            <h3 className="font-black uppercase tracking-tight">Dữ liệu sản phẩm có cấu trúc</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">Các trường thống nhất cho thành phần chất liệu, bảo quản, bao bì, nguồn gốc và chứng nhận hiện có.</p>
          </div>
          <div className="rounded-card bg-zinc-950 p-6 text-zinc-50">
            <h3 className="font-black uppercase tracking-tight">Báo cáo có thể đo lường</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">Nền tảng báo cáo tách biệt kết quả đã xác minh, dữ liệu nhà cung cấp, mục tiêu và công việc đang thực hiện.</p>
          </div>
        </div>
      </ContentSection>

      <PageCta
        title="Giúp mọi sản phẩm bền lâu hơn"
        description="Dùng hướng dẫn chọn cỡ, tuân thủ chỉ dẫn bảo quản và chọn trang bị phù hợp với mặt sân cùng cường độ sử dụng."
        action={{ label: 'Mở hướng dẫn chọn cỡ', href: '/size-guide' }}
      />
    </PublicPage>
  );
}
