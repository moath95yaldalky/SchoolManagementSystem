import {
  AcademicCapIcon,
  ArrowPathIcon,
  BookOpenIcon,
  CircleStackIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { Badge, Button, Card, Input, Progress } from "@/components/ui";
import { Page } from "@/components/shared/Page";
import { useSchoolDashboardViewModel } from "@/app/viewModels/useSchoolDashboardViewModel";

const iconMap = [UsersIcon, BookOpenIcon, ShieldCheckIcon, CircleStackIcon];

export default function Home() {
  const viewModel = useSchoolDashboardViewModel();
  const { t } = useTranslation();
  const operationChartCourses = (viewModel.dashboard?.courseLoads ?? []).slice(0, 6);
  const operationChartCategories = operationChartCourses.map((course) => course.courseName);
  const operationChartSeries = [
    {
      name: t("dashboard.graph.enrolled", { defaultValue: "Enrolled" }),
      data: operationChartCourses.map((course) => course.enrolled),
    },
    {
      name: t("dashboard.graph.capacity", { defaultValue: "Capacity" }),
      data: operationChartCourses.map((course) => course.capacity),
    },
  ];
  const totalEnrolled = operationChartCourses.reduce(
    (sum, course) => sum + course.enrolled,
    0,
  );
  const totalCapacity = operationChartCourses.reduce(
    (sum, course) => sum + course.capacity,
    0,
  );
  const capacityUtilization =
    totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;
  const operationChartOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
    },
    legend: {
      horizontalAlign: "right",
      labels: { colors: "#64748b" },
      markers: { size: 6 },
      position: "top",
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "42%",
      },
    },
    stroke: {
      colors: ["transparent"],
      show: true,
      width: 2,
    },
    tooltip: {
      shared: true,
      intersect: false,
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: operationChartCategories,
      labels: {
        rotate: 0,
        style: { colors: "#64748b", fontSize: "12px" },
        trim: true,
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    responsive: [
      {
        breakpoint: 640,
        options: {
          legend: {
            horizontalAlign: "left",
            position: "bottom",
          },
          plotOptions: {
            bar: { columnWidth: "60%" },
          },
        },
      },
    ],
  };
  const courseFillRateSeries = [
    {
      name: t("dashboard.graph.fillRate", { defaultValue: "Fill Rate" }),
      data: operationChartCourses.map((course) =>
        course.capacity > 0 ? Math.round((course.enrolled / course.capacity) * 100) : 0,
      ),
    },
  ];
  const courseFillRateOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    colors: ["#2563eb"],
    dataLabels: { enabled: false },
    fill: {
      gradient: {
        opacityFrom: 0.32,
        opacityTo: 0.02,
        shadeIntensity: 0.2,
        stops: [0, 90, 100],
      },
      type: "gradient",
    },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    tooltip: {
      y: {
        formatter: (value) => `${value}%`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: operationChartCategories,
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
        trim: true,
      },
    },
    yaxis: {
      max: 100,
      min: 0,
      labels: {
        formatter: (value) => `${Math.round(value)}%`,
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const enrollmentShareSeries = operationChartCourses.map((course) => course.enrolled);
  const enrollmentShareOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
    dataLabels: { enabled: false },
    labels: operationChartCategories,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: t("dashboard.graph.total", { defaultValue: "Total" }),
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
    tooltip: {
      y: {
        formatter: (value) => t("dashboard.enrolled", { count: value }),
      },
    },
  };
  const studentStatusCounts = viewModel.students.reduce<Record<string, number>>(
    (counts, student) => {
      const status = student.status || t("common.notAssigned");
      counts[status] = (counts[status] ?? 0) + 1;
      return counts;
    },
    {},
  );
  const studentStatusLabels = Object.keys(studentStatusCounts);
  const studentStatusSeries = Object.values(studentStatusCounts);
  const studentStatusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981", "#f59e0b", "#64748b", "#ef4444"],
    dataLabels: { enabled: false },
    labels: studentStatusLabels.map((status) =>
      status === "Active" ? t("common.active") : status,
    ),
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: t("dashboard.students"),
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  const translateMetricLabel = (label: string) => {
    const metricKey = label.replace(/\s+/g, "").toLowerCase();
    return t(`dashboard.metrics.${metricKey}`, { defaultValue: label });
  };

  const translateAlert = (alert: string) => {
    if (alert === "Operations are running within planned thresholds.") {
      return t("dashboard.alerts.plannedThresholds");
    }

    if (alert === "No active students were found in the read model.") {
      return t("dashboard.alerts.noActiveStudents");
    }

    if (alert === "School data tables are not present in the database.") {
      return t("dashboard.alerts.missingTables");
    }

    return alert;
  };

  return (
    <Page title={t("dashboard.pageTitle")}>
      <div className="transition-content w-full px-(--margin-x) py-5 lg:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-gray-500 dark:text-dark-300">
              {t("dashboard.academicYear", { year: 2026 })}
            </p>
            <h1 className="mt-1 truncate text-2xl font-semibold text-gray-900 dark:text-dark-50">
              {t("dashboard.pageTitle")}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              isIcon
              variant="outlined"
              className="size-9 rounded-lg"
              onClick={viewModel.refresh}
              title={t("common.refresh")}
            >
              <ArrowPathIcon className="size-5" />
            </Button>
          </div>
        </div>

        {viewModel.error && (
          <div className="mt-4 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error dark:text-error-light">
            {viewModel.error}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(viewModel.dashboard?.metrics ?? []).map((metric, index) => {
            const Icon = iconMap[index] ?? AcademicCapIcon;

            return (
              <Card key={metric.label} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-dark-300">
                      {translateMetricLabel(metric.label)}
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-dark-50">
                      {metric.value}
                    </p>
                  </div>
                  <div className="flex size-11 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
                    <Icon className="size-6" />
                  </div>
                </div>
                <p className="mt-3 text-sm text-success dark:text-success-light">
                  {t("dashboard.thisTerm", { value: metric.delta })}
                </p>
              </Card>
            );
          })}

          {viewModel.isLoading &&
            Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="h-32 animate-pulse p-4">
                <div className="h-4 w-28 rounded bg-gray-150 dark:bg-dark-500" />
                <div className="mt-4 h-7 w-20 rounded bg-gray-150 dark:bg-dark-500" />
                <div className="mt-5 h-3 w-24 rounded bg-gray-150 dark:bg-dark-500" />
              </Card>
            ))}
        </div>

        <Card className="mt-5 overflow-hidden p-4 sm:p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
                {t("dashboard.graph.title", { defaultValue: "Operations Graph" })}
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
                {t("dashboard.graph.subtitle", {
                  defaultValue: "Enrollment against planned course capacity",
                })}
              </p>
            </div>
            <Badge color="info" variant="soft" className="w-max rounded-full">
              {t("dashboard.readModel")}
            </Badge>
          </div>

          {operationChartCourses.length > 0 ? (
            <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
              <div className="min-w-0">
                <Chart
                  height={280}
                  options={operationChartOptions}
                  series={operationChartSeries}
                  type="bar"
                />
              </div>

              <div className="grid content-center gap-3">
                <div className="rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                  <p className="text-sm text-gray-500 dark:text-dark-300">
                    {t("dashboard.graph.utilization", {
                      defaultValue: "Capacity Utilization",
                    })}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-gray-900 dark:text-dark-50">
                    {capacityUtilization}%
                  </p>
                  <Progress
                    value={capacityUtilization}
                    color={capacityUtilization > 85 ? "warning" : "primary"}
                    className="mt-3 h-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-gray-200 p-3 dark:border-dark-500">
                    <p className="text-xs text-gray-500 dark:text-dark-300">
                      {t("dashboard.graph.totalEnrolled", {
                        defaultValue: "Enrolled",
                      })}
                    </p>
                    <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-dark-50">
                      {totalEnrolled}
                    </p>
                  </div>
                  <div className="rounded-lg border border-gray-200 p-3 dark:border-dark-500">
                    <p className="text-xs text-gray-500 dark:text-dark-300">
                      {t("dashboard.graph.totalCapacity", {
                        defaultValue: "Seats",
                      })}
                    </p>
                    <p className="mt-1 text-xl font-semibold text-gray-900 dark:text-dark-50">
                      {totalCapacity}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 h-72 animate-pulse rounded-lg bg-gray-100 dark:bg-dark-600" />
          )}
        </Card>

        <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <Card className="overflow-hidden p-4 sm:p-5 xl:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
                  {t("dashboard.graph.fillRateTitle", {
                    defaultValue: "Course Fill Rate",
                  })}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
                  {t("dashboard.graph.fillRateSubtitle", {
                    defaultValue: "Seat usage percentage by course",
                  })}
                </p>
              </div>
              <Badge color="primary" variant="soft" className="rounded-full">
                %
              </Badge>
            </div>
            {operationChartCourses.length > 0 ? (
              <Chart
                height={250}
                options={courseFillRateOptions}
                series={courseFillRateSeries}
                type="area"
              />
            ) : (
              <div className="mt-4 h-60 animate-pulse rounded-lg bg-gray-100 dark:bg-dark-600" />
            )}
          </Card>

          <Card className="overflow-hidden p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
                  {t("dashboard.graph.enrollmentShareTitle", {
                    defaultValue: "Enrollment Share",
                  })}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
                  {t("dashboard.graph.enrollmentShareSubtitle", {
                    defaultValue: "Students distributed across courses",
                  })}
                </p>
              </div>
              <Badge color="success" variant="soft" className="rounded-full">
                {totalEnrolled}
              </Badge>
            </div>
            {enrollmentShareSeries.some(Boolean) ? (
              <Chart
                height={250}
                options={enrollmentShareOptions}
                series={enrollmentShareSeries}
                type="donut"
              />
            ) : (
              <div className="mt-4 flex h-60 items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-500 dark:bg-dark-600 dark:text-dark-300">
                {t("dashboard.noStudents")}
              </div>
            )}
          </Card>

          <Card className="overflow-hidden p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
                  {t("dashboard.graph.studentStatusTitle", {
                    defaultValue: "Student Status",
                  })}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
                  {t("dashboard.graph.studentStatusSubtitle", {
                    defaultValue: "Active and inactive student split",
                  })}
                </p>
              </div>
              <Badge color="info" variant="soft" className="rounded-full">
                {viewModel.students.length}
              </Badge>
            </div>
            {studentStatusSeries.length > 0 ? (
              <Chart
                height={250}
                options={studentStatusOptions}
                series={studentStatusSeries}
                type="donut"
              />
            ) : (
              <div className="mt-4 flex h-60 items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-500 dark:bg-dark-600 dark:text-dark-300">
                {t("dashboard.noStudents")}
              </div>
            )}
          </Card>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="min-w-0">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900 dark:text-dark-50">
                {t("dashboard.courseCapacity")}
              </h2>
              <Badge color="info" variant="soft" className="rounded-full">
                {t("dashboard.readModel")}
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {(viewModel.dashboard?.courseLoads ?? []).map((course) => {
                const percent =
                  course.capacity > 0
                    ? Math.min(100, Math.round((course.enrolled / course.capacity) * 100))
                    : 0;

                return (
                  <Card key={course.courseCode} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900 dark:text-dark-50">
                          {course.courseName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-dark-300">
                          {course.courseCode}
                        </p>
                      </div>
                      <Badge
                        color={percent > 85 ? "warning" : "success"}
                        variant="soft"
                        className="rounded-full"
                      >
                        {percent}%
                      </Badge>
                    </div>
                    <Progress
                      value={percent}
                      color={percent > 85 ? "warning" : "primary"}
                      className="mt-4 h-2"
                    />
                    <div className="mt-3 flex justify-between text-sm text-gray-500 dark:text-dark-300">
                      <span>{t("dashboard.enrolled", { count: course.enrolled })}</span>
                      <span>{t("dashboard.seats", { count: course.capacity })}</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <aside className="min-w-0">
            <h2 className="mb-3 text-lg font-medium text-gray-900 dark:text-dark-50">
              {t("dashboard.alerts.title")}
            </h2>
            <div className="space-y-3">
              {(viewModel.activeAlerts.length > 0
                ? viewModel.activeAlerts
                : ["Operations are running within planned thresholds."]
              ).map((alert) => (
                <Card key={alert} className="p-4">
                  <div className="flex gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/10 text-warning">
                      <ShieldCheckIcon className="size-5" />
                    </div>
                    <p className="text-sm text-gray-700 dark:text-dark-100">
                      {translateAlert(alert)}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </aside>
        </div>

        <section className="mt-6">
          <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-dark-50">
              {t("dashboard.students")}
            </h2>
            <Input
              value={viewModel.search}
              onChange={(event) => viewModel.setSearch(event.target.value)}
              placeholder={t("dashboard.searchStudents")}
              prefix={<MagnifyingGlassIcon className="size-5" />}
              classNames={{ root: "w-full md:w-72" }}
            />
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-700 dark:text-dark-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">{t("dashboard.table.student")}</th>
                    <th className="px-4 py-3 font-medium">{t("dashboard.table.grade")}</th>
                    <th className="px-4 py-3 font-medium">{t("dashboard.table.status")}</th>
                    <th className="px-4 py-3 font-medium">{t("dashboard.table.guardian")}</th>
                    <th className="px-4 py-3 font-medium">{t("dashboard.table.enrollment")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
                  {viewModel.students.map((student) => (
                    <tr key={student.id} className="bg-white dark:bg-dark-700">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-dark-50">
                          {student.fullName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-dark-300">
                          {student.studentNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">
                        {student.gradeLevel}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          color={student.status === "Active" ? "success" : "warning"}
                          variant="soft"
                          className="rounded-full"
                        >
                          {student.status === "Active" ? t("common.active") : student.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">
                        {student.guardianEmail ?? t("common.notAssigned")}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">
                        {student.enrollmentDate}
                      </td>
                    </tr>
                  ))}
                  {!viewModel.isLoading && viewModel.students.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                      >
                        {t("dashboard.noStudents")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      </div>
    </Page>
  );
}
