import { useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import type { MediaType, ReportRange, ReportResponse } from '../types/report';

interface UseReportsParams {
  range: ReportRange;
  mediaType: MediaType | '';
}

interface UseReportsResult {
  report: ReportResponse | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useReports({
  range,
  mediaType,
}: UseReportsParams): UseReportsResult {
  const authContext = useContext(AuthContext);
  const token = authContext?.token;
  const logout = authContext?.logout;

  const [report, setReport] = useState<ReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);

  const refresh = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const rangeMode = range.mode;
  const year = range.mode === 'year' ? range.year : null;
  const from = range.mode === 'range' ? range.from : null;
  const to = range.mode === 'range' ? range.to : null;

  useEffect(() => {
    if (rangeMode === 'range') {
      if (!from || !to) {
        setReport(null);
        setError('Select both a start and end date to view reports.');
        setIsLoading(false);
        return;
      }

      if (from > to) {
        setReport(null);
        setError('The start date must be before the end date.');
        setIsLoading(false);
        return;
      }
    }

    if (!token) {
      setReport(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    const params = new URLSearchParams();

    if (rangeMode === 'year' && year !== null) {
      params.set('year', String(year));
    } else if (from && to) {
      params.set('from', from);
      params.set('to', to);
    }

    if (mediaType) {
      params.set('mediaType', mediaType);
    }

    let cancelled = false;

    setIsLoading(true);
    setError(null);

    axios
      .get<ReportResponse>(
        `${import.meta.env.VITE_URL}/reports?${params.toString()}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((response) => {
        if (cancelled) return;
        setReport(response.data);
        setIsLoading(false);
      })
      .catch((requestError) => {
        if (cancelled) return;

        const status = (
          requestError as { response?: { status?: number } } | undefined
        )?.response?.status;

        if (status === 401) {
          setError('Unauthorized access. Please log in.');
          logout?.();
        } else if (status === 400) {
          setError(
            'The selected period is not valid. Check the dates and try again.'
          );
        } else if (status === 500) {
          setError('Internal server error. Please try again later.');
        } else {
          setError(
            'An error occurred while fetching reports. Please try again later.'
          );
        }

        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout, rangeMode, year, from, to, mediaType, reloadKey]);

  return { report, isLoading, error, refresh };
}
