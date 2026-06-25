import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DashboardViewModel,
  StudentDto,
  getDashboard,
  searchStudents,
} from "@/app/services/schoolApi";

export function useSchoolDashboardViewModel() {
  const [dashboard, setDashboard] = useState<DashboardViewModel | null>(null);
  const [students, setStudents] = useState<StudentDto[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [dashboardResult, studentsResult] = await Promise.all([
        getDashboard(),
        searchStudents(search),
      ]);

      setDashboard(dashboardResult);
      setStudents(studentsResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const activeAlerts = useMemo(
    () => dashboard?.alerts.filter(Boolean) ?? [],
    [dashboard],
  );

  return {
    dashboard,
    students,
    search,
    setSearch,
    isLoading,
    error,
    activeAlerts,
    refresh,
  };
}
