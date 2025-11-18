import { useState, useCallback } from 'react';

interface ServiceabilityResponse {
  serviceable: boolean;
  city?: string;
  state?: string;
  deliveryCharge: number;
  expressCharge: number;
  freeDeliveryThreshold: number;
  estimatedDays: { min: number; max: number };
  availableSlots: any[];
  message: string;
}

export const useDelivery = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkPincodeServiceability = useCallback(async (pincode: string): Promise<ServiceabilityResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/delivery/check-pincode?pincode=${pincode}`);
      
      if (!response.ok) {
        throw new Error('Failed to check serviceability');
      }
      
      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAvailableDates = useCallback(async () => {
    try {
      const response = await fetch('/api/delivery/available-dates');
      
      if (!response.ok) {
        throw new Error('Failed to fetch available dates');
      }
      
      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const getTimeSlots = useCallback(async (date: string) => {
    try {
      const response = await fetch(`/api/delivery/time-slots?date=${date}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch time slots');
      }
      
      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      throw err;
    }
  }, []);

  return {
    checkPincodeServiceability,
    getAvailableDates,
    getTimeSlots,
    loading,
    error,
  };
};