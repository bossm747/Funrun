import { useGetStatsOverview, useGetRegistrationsByDay, useGetCategoryDistribution, useGetPaymentSummary, useGetShirtSizeBreakdown } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, PhilippinePeso, Target, ScanLine } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#ffc24b', '#ff5d3b', '#eef0ff', '#15173a', '#4CAF50'];

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetStatsOverview();
  const { data: dailyStats } = useGetRegistrationsByDay();
  const { data: categoryStats } = useGetCategoryDistribution();
  const { data: paymentStats } = useGetPaymentSummary();
  const { data: shirtStats } = useGetShirtSizeBreakdown();

  if (statsLoading || !stats) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold font-serif">Command Center</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif text-foreground mb-2">Command Center</h1>
        <p className="text-muted-foreground">Live overview of the Fly High Fun Run 2026 event.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalParticipants}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.approvedParticipants} approved</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <PhilippinePeso className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₱{stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats.pendingPayments} pending payments</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Available Slots</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.availableSlots}</div>
            <p className="text-xs text-muted-foreground mt-1">out of {stats.totalSlots} total</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-white/10">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Checked In</CardTitle>
            <ScanLine className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.checkedIn}</div>
            <p className="text-xs text-muted-foreground mt-1">On race day</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Registrations */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Daily Registrations</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {dailyStats && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="date" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#15173a', borderColor: '#ffffff20' }} />
                  <Line type="monotone" dataKey="count" stroke="#ffc24b" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Category Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            {categoryStats && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="category"
                  >
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#15173a', borderColor: '#ffffff20' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Payment Summary */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Revenue by Method</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {paymentStats && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentStats.byMethod}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="method" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#15173a', borderColor: '#ffffff20' }} />
                  <Bar dataKey="amount" fill="#ff5d3b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Shirt Sizes */}
        <Card className="bg-card border-white/10">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Shirt Size Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {shirtStats && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={shirtStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis type="number" stroke="#888" fontSize={12} />
                  <YAxis dataKey="size" type="category" stroke="#888" fontSize={12} />
                  <RechartsTooltip contentStyle={{ backgroundColor: '#15173a', borderColor: '#ffffff20' }} />
                  <Bar dataKey="count" fill="#ffc24b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
