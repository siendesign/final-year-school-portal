import {
  TutorService,
  CreateTutorRequest,
  CreateTutorResponse,
  ApiError,
} from "./../controllers/services/tutorServices";
import { useState } from "react";


export const useTutorCreation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<CreateTutorResponse | null>(null);

  const createTutor = async (tutorData: CreateTutorRequest) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await TutorService.createTutor(tutorData);
      setSuccess(result);
      return result;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An unknown error occurred";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setError(null);
    setSuccess(null);
    setLoading(false);
  };

  return {
    createTutor,
    loading,
    error,
    success,
    reset,
  };
};
