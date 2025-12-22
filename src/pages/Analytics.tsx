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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);
export default function Analytics() {
  const stats = [
    { title: 'Total Sales', value: '$2.4M', change: '+12.5%', icon: DollarSign },
    { title: 'Vehicles Sold', value: '156', change: '+8.2%', icon: Car },
    { title: 'Avg. Transaction', value: '$15.4K', change: '+3.1%', icon: TrendingUp },
    { title: 'Active Deals', value: '23', change: '-2.3%', icon: BarChart3 },
  ];
  const salesTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Vehicles Sold',
        data: [120, 145, 170, 160, 185, 210],
        borderWidth: 2,
        borderColor: '#9c9c9cff',
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: '#DC3F40',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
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
          <h1 className="text-2xl font-bold text-foreground">Analytics & Predictions</h1>
          <p className="text-muted-foreground">Sales performance and AI predictions</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={`text-xs ${stat.change.startsWith('+') ? 'text-green-600' : 'text-destructive'}`}>
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Sales Trend</CardTitle>
              <CardDescription>Monthly vehicle sales performance</CardDescription>
            </CardHeader>
            <CardContent>
              {/* <div className="h-64 flex items-center justify-center border border-dashed border-border rounded-lg">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Chart visualization</p>
                  <p className="text-xs text-muted-foreground">Enable Cloud for real data</p>
                </div>
                
              </div> */}
              <div className="h-64">
                <Line data={salesTrendData} options={salesTrendOptions} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Predictions</CardTitle>
              <CardDescription>Predicted stock requirements for next month</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Predicted Sales</p>
                <p className="text-3xl font-bold">195 Vehicles</p>
                <p className="text-xs text-green-600">+7.8% expected growth</p>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Recommended Stock TOYOTA FORTUNER LEGENDER</p>
                  <p className="text-xl font-bold">50 Units</p>
                </div>
                <span className="text-sm text-yellow-600">Medium Risk</span>
              </div>
              <Button className='w-full'>PREDICT</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
