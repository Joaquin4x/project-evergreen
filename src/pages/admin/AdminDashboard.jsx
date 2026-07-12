import { Bell, CalendarDays } from "lucide-react";
import StatCard from "../../components/admin/StatCard";
import CircularMetric from "../../components/admin/CircularMetric";
import GoalProgress from "../../components/admin/GoalProgress";
import ProfitCard from "../../components/admin/ProfitCard";
import StockTable from "../../components/admin/StockTable";
import ProjectionCard from "../../components/admin/ProjectionCard";
import RecentSales from "../../components/admin/RecentSales";
import { dashboardStats, stockProducts, recentSales, projectionData } from "../../data/adminData";
import SalesManagement from "../../components/admin/SalesManagement";
import SalesChart from "../../components/admin/SalesChart";
function AdminDashboard() {
  return (
    <section className="min-h-screen px-6 py-8 md:px-10 lg:px-12">
      <header className="flex flex-col gap-6 border-b border-[#C7A15A]/10 pb-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#C7A15A]">
            Panel administrativo
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            Resumen del negocio
          </h2>

        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-[#C7A15A]/10 bg-[#182018] px-4 py-3 text-sm text-[#B8B3A7] transition hover:border-[#C7A15A]/40"
          >
            <CalendarDays size={18} />
            Julio 2026
          </button>

          <button
            type="button"
            aria-label="Notificaciones"
            className="relative rounded-xl border border-[#C7A15A]/10 bg-[#182018] p-3 text-[#B8B3A7] transition hover:border-[#C7A15A]/40 hover:text-[#C7A15A]"
          >
            <Bell size={20} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#C7A15A]" />
          </button>
        </div>
      </header>
<SalesManagement/>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
          
        ))}
      </div>
      
      <div className="mt-8 grid gap-6 lg:grid-cols-4">
        
  <SalesChart />
        
  <CircularMetric
    title="Margen de ganancia"
    value="36%"
    label="margen neto"
    percentage={36}
    description="La rentabilidad aumentó un 4% respecto al mes anterior."
  />

  <GoalProgress
    current={128500}
    goal={165000}
  />
</div>
<div className="mt-8 grid gap-6 lg:grid-cols-2">
  <ProfitCard
    revenue={128500}
    costs={82200}
  />
</div>
<div className="mt-8">
  <StockTable products={stockProducts} />
</div>
<div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_0.8fr]">

  <ProjectionCard
    currentRevenue={projectionData.currentRevenue}
    daysElapsed={projectionData.daysElapsed}
    daysInMonth={projectionData.daysInMonth}
    previousMonthRevenue={projectionData.previousMonthRevenue}
  />
</div>
    </section>

);
}


export default AdminDashboard;


