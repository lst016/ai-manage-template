import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Card, Button, Space } from 'antd';
import { PlusOutlined, SaveOutlined } from '@ant-design/icons';
import ChartCard from './ChartCard';
import MetricCard from './MetricCard';
import DataTableCard from './DataTableCard';
import { Dashboard, DashboardCard } from '@/api/dashboard';
import type { LayoutItem, Layout } from 'react-grid-layout';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface Props {
  dashboard: Dashboard;
  cards: DashboardCard[];
  onLayoutChange: (layout: Layout) => void;
  onSave: (layout: string) => void;
  editable?: boolean;
}

export default function DashboardGrid({ cards, onLayoutChange, onSave, editable = true }: Props) {
  const layout: LayoutItem[] = cards.map((card, index) => ({
    i: String(card.id || index),
    x: card.positionX,
    y: card.positionY,
    w: card.width,
    h: card.height,
    minW: 2,
    minH: 2,
  }));

  const renderCard = (card: DashboardCard) => {
    switch (card.cardType) {
      case 'chart':
        return <ChartCard card={card} />;
      case 'metric':
        return <MetricCard card={card} />;
      case 'table':
        return <DataTableCard card={card} />;
      default:
        return <Card title={card.title}>Unknown card type</Card>;
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        {editable && (
          <>
            <Button icon={<PlusOutlined />}>
              添加卡片
            </Button>
            <Button icon={<SaveOutlined />} type="primary" onClick={() => onSave('')}>
              保存布局
            </Button>
          </>
        )}
      </Space>

      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: layout }}
        breakpoints={{ lg: 1200, md: 996, sm: 768 }}
        cols={{ lg: 12, md: 10, sm: 6 }}
        rowHeight={80}
        draggableHandle=".card-drag-handle"
        onLayoutChange={(currentLayout) => onLayoutChange(currentLayout)}
        isDraggable={editable}
        isResizable={editable}
      >
        {cards.map((card, index) => (
          <div key={String(card.id || index)}>
            {renderCard(card)}
          </div>
        ))}
      </ResponsiveGridLayout>
    </div>
  );
}
