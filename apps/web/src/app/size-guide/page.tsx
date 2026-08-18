import type { Metadata } from 'next';
import { Footprints, Ruler } from 'lucide-react';
import {
  CheckList,
  ContentSection,
  InfoPanel,
  PageCta,
  PageHero,
  ProcessList,
  PublicPage,
} from '../../components/content/public-page';

export const metadata: Metadata = {
  title: 'Hướng dẫn chọn cỡ | APEXCORE',
  description: 'Đo bàn chân và cơ thể, so sánh bảng cỡ APEXCORE và tự tin chọn trang bị hiệu năng cao.',
};

const footwearSizes = [
  ['23.0', '36', '5', '4'],
  ['23.5', '37', '5.5', '4.5'],
  ['24.0', '38', '6.5', '5.5'],
  ['24.5', '39', '7', '6'],
  ['25.0', '40', '8', '7'],
  ['25.5', '41', '8.5', '7.5'],
  ['26.0', '42', '9', '8'],
  ['26.5', '43', '10', '9'],
  ['27.0', '44', '10.5', '9.5'],
  ['28.0', '45', '11.5', '10.5'],
];

const apparelSizes = [
  ['XS', '82-87', '66-71', '82-87'],
  ['S', '88-94', '72-78', '88-94'],
  ['M', '95-101', '79-86', '95-101'],
  ['L', '102-109', '87-94', '102-109'],
  ['XL', '110-118', '95-104', '110-118'],
  ['XXL', '119-128', '105-114', '119-128'],
];

export default function SizeGuidePage() {
  return (
    <PublicPage>
      <PageHero
        title="Hướng dẫn chọn cỡ và độ vừa vặn"
        description="Đo một lần, so sánh kỹ và chọn độ vừa vặn hỗ trợ chuyển động của bạn."
        aside={
          <InfoPanel title="Độ vừa vặn là ưu tiên">
            <div className="flex items-start gap-3">
              <Ruler className="mt-0.5 h-5 w-5 flex-none text-foreground" aria-hidden="true" />
              <p>Độ vừa vặn có thể khác nhau theo thương hiệu và mẫu. Hãy kết hợp hướng dẫn trên trang sản phẩm với các bảng tham khảo này.</p>
            </div>
          </InfoPanel>
        }
      />

      <ContentSection title="Đo bàn chân" description="Đo cả hai bàn chân vào cuối ngày khi mang đôi tất bạn dự định sử dụng.">
        <ProcessList
          items={[
            { title: 'Chuẩn bị mặt phẳng', description: 'Đặt một tờ giấy sát tường trên sàn cứng và bằng phẳng.' },
            { title: 'Đứng tự nhiên', description: 'Đặt gót chân sát tường và dồn đều toàn bộ trọng lượng lên bàn chân.' },
            { title: 'Đánh dấu điểm dài nhất', description: 'Đánh dấu đầu ngón chân dài nhất, sau đó đo từ tường bằng centimet.' },
            { title: 'Dùng kết quả lớn hơn', description: 'So sánh bàn chân dài hơn với bảng. Nếu nằm giữa hai cỡ, hãy chọn cỡ lớn hơn.' },
          ]}
        />
      </ContentSection>

      <ContentSection title="Bảng tham khảo giày" className="border-y border-border bg-surface-subtle">
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">Quy đổi chiều dài bàn chân và cỡ giày quốc tế</caption>
              <thead className="border-b border-border bg-bg-secondary text-xs font-bold uppercase tracking-wider text-foreground-muted">
                <tr>
                  <th className="px-5 py-4">Chiều dài bàn chân (cm)</th>
                  <th className="px-5 py-4">EU</th>
                  <th className="px-5 py-4">US</th>
                  <th className="px-5 py-4">UK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {footwearSizes.map((row) => (
                  <tr key={row[0]} className="hover:bg-bg-secondary/60">
                    {row.map((cell) => <td key={cell} className="px-5 py-3.5 font-medium">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ContentSection>

      <ContentSection title="Bảng tham khảo trang phục" description="Mọi số đo là số đo cơ thể theo centimet, không phải kích thước của trang phục.">
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <caption className="sr-only">Bảng số đo cơ thể chọn trang phục</caption>
              <thead className="border-b border-border bg-bg-secondary text-xs font-bold uppercase tracking-wider text-foreground-muted">
                <tr>
                  <th className="px-5 py-4">Cỡ</th>
                  <th className="px-5 py-4">Ngực</th>
                  <th className="px-5 py-4">Eo</th>
                  <th className="px-5 py-4">Hông</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {apparelSizes.map((row) => (
                  <tr key={row[0]} className="hover:bg-bg-secondary/60">
                    {row.map((cell) => <td key={cell} className="px-5 py-3.5 font-medium">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-8 rounded-card bg-bg-secondary p-6">
          <div className="flex items-center gap-3">
            <Footprints className="h-5 w-5" aria-hidden="true" />
            <h3 className="text-sm font-black uppercase">Lưu ý về độ vừa vặn</h3>
          </div>
          <div className="mt-5">
            <CheckList items={['Giày chạy cần ôm gót chắc chắn nhưng vẫn đủ chỗ cho ngón chân giãn ra.', 'Giày bóng đá cần ôm chân nhưng không gây điểm tì hoặc co ngón chân.', 'Trang phục nén cơ được thiết kế ôm sát; hãy chọn cỡ lớn hơn nếu muốn mặc thoải mái.', 'Hãy đo lại khi đổi thương hiệu, loại giày hoặc độ dày của tất.']} />
          </div>
        </div>
      </ContentSection>

      <PageCta
        title="Vẫn phân vân giữa hai cỡ?"
        description="Hãy cho bộ phận hỗ trợ biết mẫu sản phẩm, chiều dài đã đo và cỡ bạn thường dùng để nhận tư vấn chính xác hơn."
        action={{ label: 'Nhờ tư vấn chọn cỡ', href: '/contact' }}
      />
    </PublicPage>
  );
}
