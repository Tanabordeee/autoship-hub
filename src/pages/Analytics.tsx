import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Car, DollarSign, AlertCircle } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useChangeLanguage } from '@/contexts/ChangeLanguageContext';
import { useEffect, useState } from 'react';
import api from '@/lib/axios';
import Swal from 'sweetalert2';
import { Loader2 } from 'lucide-react';

interface StatItem {
  title: string;
  value: string;
  change: string;
  icon?: string;
}

interface TrendDataset {
  label: string;
  data: number[];
  borderColor: string;
  tension: number;
}

interface TrendData {
  labels: string[];
  datasets: TrendDataset[];
}

interface AnalyticsData {
  stats: StatItem[];
  sales_trend: TrendData;
}

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);
export default function Analytics() {
  const { lang } = useChangeLanguage();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const iconMap: Record<string, any> = {
    'DollarSign': DollarSign,
    'Car': Car,
    'TrendingUp': TrendingUp,
    'BarChart3': BarChart3,
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      Swal.fire({
        icon: 'error',
        title: lang === 'th' ? 'เกิดข้อผิดพลาด' : 'Error',
        text: lang === 'th' ? 'ไม่สามารถดึงข้อมูลการวิเคราะห์ได้' : 'Failed to fetch analytics data',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <AppLayout allowedRoles={['admin']}>
        <div className="flex flex-col items-center justify-center h-[80vh]">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">{lang === 'th' ? 'กำลังโหลดข้อมูล...' : 'Loading analytics data...'}</p>
        </div>
      </AppLayout>
    );
  }

  const salesTrendData = {
    labels: data.sales_trend.labels,
    datasets: data.sales_trend.datasets.map(ds => ({
      ...ds,
      borderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7,
      pointBackgroundColor: '#DC3F40',
      pointBorderColor: '#ffffff',
      pointBorderWidth: 2,
    })),
  };

  const salesTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 50,
        },
      },
    },
  };

  return (
    <AppLayout allowedRoles={['admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{lang === "th" ? "การวิเคราะห์และทำนาย" : "Analytics & Predictions"}</h1>
          <p className="text-muted-foreground">{lang === "th" ? "แสดงยอดขาย" : "Sales performance"}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {data.stats.map((stat) => {
            const Icon = iconMap[stat.icon || 'BarChart3'] || BarChart3;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title === "Total Sales" ? lang === "th" ? "ยอดขายรวม" : "Total Sales" :
                      stat.title === "Vehicles Sold" ? lang === "th" ? "จำนวนรถที่ขายได้" : "Vehicles Sold" :
                        stat.title === "Avg. Transaction" ? lang === "th" ? "มูลค่าเฉลี่ยต่อหนึ่งธุรกรรม" : "Average Transaction" :
                          stat.title === "Active Deals" ? lang === "th" ? "จำนวนดีลที่ยังไม่ได้ปิดการขาย" : "Active Deals" :
                            stat.title}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className={`text-xs ${stat.change.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
                    {stat.change} {lang === "th" ? "จากเดือนก่อนหน้า" : "from last month"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>{lang === "th" ? "แนวโน้มของยอดขาย" : "Sales Trend"}</CardTitle>
              <CardDescription>{lang === "th" ? "แสดงแนวโน้มของยอดขายของแต่ละเดือน" : "Monthly vehicle sales performance"}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <Line data={salesTrendData} options={salesTrendOptions} />
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </AppLayout>
  );
}
