"use client";

import { useCallback, useEffect, useState } from "react";
import { demoAnswers, type Answers } from "./assessment";
import { defaultProfile, type CompanyProfile } from "./financial";
import { PROFILE_KEY, readHistory, readJson, readSavedAnswers, type ScorePoint } from "./storage";

/**
 * Loads the user's saved assessment answers, company profile and score history from this browser.
 * Falls back to the demo answers when no assessment has been taken.
 */
export function useSavedData() {
  const [loaded, setLoaded] = useState(false);
  const [answers, setAnswers] = useState<Answers>(demoAnswers);
  const [usingDemo, setUsingDemo] = useState(true);
  const [profile, setProfileState] = useState<CompanyProfile>(defaultProfile);
  const [history, setHistory] = useState<ScorePoint[]>([]);

  useEffect(() => {
    const saved = readSavedAnswers();
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
      setAnswers(saved);
      setUsingDemo(false);
    }
    const p = readJson<CompanyProfile>(PROFILE_KEY);
    if (p) setProfileState({ ...defaultProfile, ...p });
    setHistory(readHistory());
    setLoaded(true);
  }, []);

  const setProfile = useCallback((update: (p: CompanyProfile) => CompanyProfile) => {
    setProfileState((prev) => {
      const next = update(prev);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { loaded, answers, usingDemo, profile, setProfile, history };
}
